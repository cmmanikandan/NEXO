import {
  collection,
  doc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  onSnapshot,
  deleteDoc,
  updateDoc,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { firestore } from './firebase';
import { PublicProfile, Friendship, FriendRequest, PersistentMessage, MessageReply } from '@shared/types';

// Helper to construct deterministic conversation ID
export function getConversationId(userId1: string, userId2: string): string {
  const [u1, u2] = [userId1, userId2].sort();
  return `conv_${u1}_${u2}`;
}

// Local cache keys for offline / restart resilience
const LOCAL_FRIENDS_PREFIX = 'nexo_cache_friends_';
const LOCAL_REQUESTS_PREFIX = 'nexo_cache_requests_';
const LOCAL_MESSAGES_PREFIX = 'nexo_cache_msgs_';

function getLocalCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function setLocalCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota
  }
}

export const firestoreService = {
  /**
   * Check if two users are already friends
   */
  async checkAreFriends(userId: string, targetUserId: string): Promise<boolean> {
    if (!firestore || !userId || !targetUserId) return false;
    try {
      const friendDoc = await getDoc(doc(firestore, `friends/${userId}/friendsList`, targetUserId));
      return friendDoc.exists();
    } catch (err) {
      console.warn('[firestoreService] checkAreFriends error:', err);
      return false;
    }
  },

  /**
   * Send a friend request with duplicate prevention
   */
  async sendFriendRequest(
    fromUid: string,
    toUid: string,
    senderProfile: PublicProfile,
    receiverProfile?: PublicProfile
  ): Promise<{ success: boolean; alreadyExists?: boolean; alreadyFriends?: boolean; requestId?: string }> {
    if (!fromUid || !toUid) {
      return { success: false };
    }

    // 1. Check if already friends
    const areFriends = await this.checkAreFriends(fromUid, toUid);
    if (areFriends) {
      return { success: false, alreadyFriends: true };
    }

    const requestId = `req_${fromUid}_${toUid}`;

    if (!firestore) {
      // Local fallback
      const cached = getLocalCache<FriendRequest[]>(`${LOCAL_REQUESTS_PREFIX}${toUid}`) || [];
      if (cached.some((r) => (r.senderId === fromUid && r.receiverId === toUid) || (r.senderId === toUid && r.receiverId === fromUid))) {
        return { success: false, alreadyExists: true, requestId };
      }
      const newReq: FriendRequest = {
        id: requestId,
        senderId: fromUid,
        receiverId: toUid,
        sender: senderProfile,
        receiver: receiverProfile,
        status: 'pending',
        createdAt: new Date().toISOString(),
      };
      setLocalCache(`${LOCAL_REQUESTS_PREFIX}${toUid}`, [newReq, ...cached]);
      return { success: true, requestId };
    }

    try {
      // 2. Check if a request already exists between them in either direction
      const existingDocRef = doc(firestore, 'friendRequests', requestId);
      const existingDoc = await getDoc(existingDocRef);
      if (existingDoc.exists() && existingDoc.data()?.status === 'pending') {
        return { success: false, alreadyExists: true, requestId };
      }

      // Also check reverse request (where toUid sent to fromUid)
      const reverseRequestId = `req_${toUid}_${fromUid}`;
      const reverseDoc = await getDoc(doc(firestore, 'friendRequests', reverseRequestId));
      if (reverseDoc.exists() && reverseDoc.data()?.status === 'pending') {
        return { success: false, alreadyExists: true, requestId: reverseRequestId };
      }

      // 3. Create request document
      const requestData = {
        id: requestId,
        fromUid,
        toUid,
        senderId: fromUid,
        receiverId: toUid,
        sender: senderProfile,
        receiver: receiverProfile || null,
        status: 'pending',
        createdAt: Date.now(),
      };

      await setDoc(existingDocRef, requestData);
      return { success: true, requestId };
    } catch (err) {
      console.error('[firestoreService] sendFriendRequest error:', err);
      return { success: false };
    }
  },

  /**
   * Accept friend request:
   * - Sets request status to 'accepted'
   * - Writes two-way permanent friendship in Firestore
   */
  async acceptFriendRequest(
    requestId: string,
    acceptorProfile: PublicProfile,
    fallbackPartner?: { id: string; profile: PublicProfile }
  ): Promise<{ success: boolean; friendship?: Friendship }> {
    if (!firestore) {
      // Local fallback
      const receiverId = acceptorProfile?.id;
      if (receiverId) {
        const cachedReqs = getLocalCache<FriendRequest[]>(`${LOCAL_REQUESTS_PREFIX}${receiverId}`) || [];
        const req = cachedReqs.find((r) => r.id === requestId);
        const senderId = req ? req.senderId : fallbackPartner?.id;
        const senderProfile = req ? req.sender : fallbackPartner?.profile;

        if (senderId && senderProfile) {
          const now = Date.now();
          const receiverFriendship: Friendship = {
            id: `f_${receiverId}_${senderId}`,
            userId: receiverId,
            friendId: senderId,
            friend: senderProfile,
            status: 'active',
            createdAt: new Date(now).toISOString(),
          };
          const senderFriendship: Friendship = {
            id: `f_${senderId}_${receiverId}`,
            userId: senderId,
            friendId: receiverId,
            friend: acceptorProfile,
            status: 'active',
            createdAt: new Date(now).toISOString(),
          };

          // Save to receiver's friends
          const receiverFriends = getLocalCache<Friendship[]>(`${LOCAL_FRIENDS_PREFIX}${receiverId}`) || [];
          setLocalCache(`${LOCAL_FRIENDS_PREFIX}${receiverId}`, [
            receiverFriendship,
            ...receiverFriends.filter((f) => f.friendId !== senderId),
          ]);

          // Save to sender's friends
          const senderFriends = getLocalCache<Friendship[]>(`${LOCAL_FRIENDS_PREFIX}${senderId}`) || [];
          setLocalCache(`${LOCAL_FRIENDS_PREFIX}${senderId}`, [
            senderFriendship,
            ...senderFriends.filter((f) => f.friendId !== receiverId),
          ]);

          // Remove request from pending
          setLocalCache(
            `${LOCAL_REQUESTS_PREFIX}${receiverId}`,
            cachedReqs.filter((r) => r.id !== requestId)
          );

          return { success: true, friendship: receiverFriendship };
        }
      }
      return { success: true };
    }

    try {
      const requestRef = doc(firestore, 'friendRequests', requestId);
      const reqSnap = await getDoc(requestRef);

      if (!reqSnap.exists()) {
        if (fallbackPartner) {
          const senderId = fallbackPartner.id;
          const receiverId = acceptorProfile.id;
          const senderProfile = fallbackPartner.profile;
          const receiverProfile = acceptorProfile;
          const now = Date.now();
          const batch = writeBatch(firestore);

          const senderFriendRef = doc(firestore, `friends/${senderId}/friendsList`, receiverId);
          const senderFriendship: Friendship = {
            id: `f_${senderId}_${receiverId}`,
            userId: senderId,
            friendId: receiverId,
            friend: receiverProfile,
            status: 'active',
            createdAt: new Date(now).toISOString(),
          };
          batch.set(senderFriendRef, { ...senderFriendship, createdAtTimestamp: now });

          const receiverFriendRef = doc(firestore, `friends/${receiverId}/friendsList`, senderId);
          const receiverFriendship: Friendship = {
            id: `f_${receiverId}_${senderId}`,
            userId: receiverId,
            friendId: senderId,
            friend: senderProfile,
            status: 'active',
            createdAt: new Date(now).toISOString(),
          };
          batch.set(receiverFriendRef, { ...receiverFriendship, createdAtTimestamp: now });

          const convId = getConversationId(senderId, receiverId);
          const convRef = doc(firestore, 'conversations', convId);
          batch.set(
            convRef,
            {
              id: convId,
              participants: [senderId, receiverId],
              updatedAt: now,
            },
            { merge: true }
          );

          await batch.commit();

          const receiverFriends = getLocalCache<Friendship[]>(`${LOCAL_FRIENDS_PREFIX}${receiverId}`) || [];
          setLocalCache(`${LOCAL_FRIENDS_PREFIX}${receiverId}`, [
            receiverFriendship,
            ...receiverFriends.filter((f) => f.friendId !== senderId),
          ]);

          return { success: true, friendship: receiverFriendship };
        }

        console.warn('[firestoreService] acceptFriendRequest: request not found', requestId);
        return { success: false };
      }

      const reqData = reqSnap.data();
      const senderId = reqData.fromUid || reqData.senderId;
      const receiverId = reqData.toUid || reqData.receiverId;
      const senderProfile: PublicProfile = reqData.sender;
      const receiverProfile: PublicProfile = acceptorProfile || reqData.receiver;

      const now = Date.now();
      const batch = writeBatch(firestore);

      // 1. Mark request accepted
      batch.update(requestRef, { status: 'accepted', acceptedAt: now });

      // 2. Add friendship for Sender (sees receiver as friend)
      const senderFriendRef = doc(firestore, `friends/${senderId}/friendsList`, receiverId);
      const senderFriendship: Friendship = {
        id: `f_${senderId}_${receiverId}`,
        userId: senderId,
        friendId: receiverId,
        friend: receiverProfile,
        status: 'active',
        createdAt: new Date(now).toISOString(),
      };
      batch.set(senderFriendRef, {
        ...senderFriendship,
        createdAtTimestamp: now,
      });

      // 3. Add friendship for Receiver (sees sender as friend)
      const receiverFriendRef = doc(firestore, `friends/${receiverId}/friendsList`, senderId);
      const receiverFriendship: Friendship = {
        id: `f_${receiverId}_${senderId}`,
        userId: receiverId,
        friendId: senderId,
        friend: senderProfile,
        status: 'active',
        createdAt: new Date(now).toISOString(),
      };
      batch.set(receiverFriendRef, {
        ...receiverFriendship,
        createdAtTimestamp: now,
      });

      // 4. Initialize conversation document
      const convId = getConversationId(senderId, receiverId);
      const convRef = doc(firestore, 'conversations', convId);
      batch.set(
        convRef,
        {
          id: convId,
          participants: [senderId, receiverId],
          updatedAt: now,
        },
        { merge: true }
      );

      await batch.commit();

      const receiverFriends = getLocalCache<Friendship[]>(`${LOCAL_FRIENDS_PREFIX}${receiverId}`) || [];
      setLocalCache(`${LOCAL_FRIENDS_PREFIX}${receiverId}`, [
        receiverFriendship,
        ...receiverFriends.filter((f) => f.friendId !== senderId),
      ]);

      return { success: true, friendship: receiverFriendship };
    } catch (err) {
      console.error('[firestoreService] acceptFriendRequest error:', err);
      return { success: false };
    }
  },

  /**
   * Decline friend request
   */
  async declineFriendRequest(requestId: string): Promise<boolean> {
    if (!firestore) return true;
    try {
      const requestRef = doc(firestore, 'friendRequests', requestId);
      await updateDoc(requestRef, { status: 'declined', declinedAt: Date.now() });
      return true;
    } catch (err) {
      console.error('[firestoreService] declineFriendRequest error:', err);
      return false;
    }
  },

  /**
   * Subscribe to permanent friends list for a user
   */
  subscribeFriends(
    userId: string,
    callback: (friends: Friendship[]) => void
  ): Unsubscribe {
    if (!userId) {
      callback([]);
      return () => {};
    }

    // Populate from local cache immediately to prevent flash
    const cached = getLocalCache<Friendship[]>(`${LOCAL_FRIENDS_PREFIX}${userId}`);
    if (cached) {
      callback(cached);
    }

    if (!firestore) {
      return () => {};
    }

    try {
      const friendsCol = collection(firestore, `friends/${userId}/friendsList`);
      return onSnapshot(
        friendsCol,
        (snapshot) => {
          const list: Friendship[] = [];
          snapshot.forEach((d) => {
            const data = d.data();
            list.push({
              id: data.id || `f_${userId}_${d.id}`,
              userId: data.userId || userId,
              friendId: data.friendId || d.id,
              friend: data.friend,
              status: data.status || 'active',
              createdAt: data.createdAt || new Date().toISOString(),
              lastMessage: data.lastMessage,
              isOnline: data.isOnline,
            });
          });
          setLocalCache(`${LOCAL_FRIENDS_PREFIX}${userId}`, list);
          callback(list);
        },
        (error) => {
          console.warn('[firestoreService] subscribeFriends snapshot error:', error);
          if (cached) callback(cached);
        }
      );
    } catch (err) {
      console.warn('[firestoreService] subscribeFriends init error:', err);
      return () => {};
    }
  },

  /**
   * Subscribe to incoming pending friend requests for a user
   */
  subscribeRequests(
    userId: string,
    callback: (requests: FriendRequest[]) => void
  ): Unsubscribe {
    if (!userId) {
      callback([]);
      return () => {};
    }

    const cached = getLocalCache<FriendRequest[]>(`${LOCAL_REQUESTS_PREFIX}${userId}`);
    if (cached) {
      callback(cached);
    }

    if (!firestore) {
      return () => {};
    }

    try {
      const q = query(
        collection(firestore, 'friendRequests'),
        where('toUid', '==', userId),
        where('status', '==', 'pending')
      );

      return onSnapshot(
        q,
        (snapshot) => {
          const list: FriendRequest[] = [];
          snapshot.forEach((d) => {
            const data = d.data();
            list.push({
              id: d.id,
              senderId: data.fromUid || data.senderId,
              receiverId: data.toUid || data.receiverId,
              sender: data.sender,
              receiver: data.receiver,
              status: data.status,
              createdAt: typeof data.createdAt === 'number'
                ? new Date(data.createdAt).toISOString()
                : data.createdAt || new Date().toISOString(),
            });
          });
          setLocalCache(`${LOCAL_REQUESTS_PREFIX}${userId}`, list);
          callback(list);
        },
        (error) => {
          console.warn('[firestoreService] subscribeRequests snapshot error:', error);
          if (cached) callback(cached);
        }
      );
    } catch (err) {
      console.warn('[firestoreService] subscribeRequests init error:', err);
      return () => {};
    }
  },

  /**
   * Remove a friend from both users' permanent friends list
   */
  async removeFriend(userId: string, friendId: string): Promise<boolean> {
    if (!userId || !friendId) return false;
    if (!firestore) return true;

    try {
      const batch = writeBatch(firestore);
      batch.delete(doc(firestore, `friends/${userId}/friendsList`, friendId));
      batch.delete(doc(firestore, `friends/${friendId}/friendsList`, userId));
      await batch.commit();
      return true;
    } catch (err) {
      console.error('[firestoreService] removeFriend error:', err);
      return false;
    }
  },

  /**
   * Block a user
   */
  async blockUser(userId: string, targetUserId: string): Promise<boolean> {
    if (!userId || !targetUserId) return false;
    if (!firestore) return true;

    try {
      const blockRef = doc(firestore, `blocked/${userId}/blockedList`, targetUserId);
      await setDoc(blockRef, {
        userId,
        blockedId: targetUserId,
        createdAt: Date.now(),
      });
      // Also remove friendship if active
      await this.removeFriend(userId, targetUserId);
      return true;
    } catch (err) {
      console.error('[firestoreService] blockUser error:', err);
      return false;
    }
  },

  /**
   * Send a friend message with 24-hour auto-expiration
   */
  async sendMessage(
    conversationId: string,
    senderId: string,
    receiverId: string,
    content: string,
    replyTo?: MessageReply,
    type: 'text' | 'screenshot' = 'text'
  ): Promise<PersistentMessage | null> {
    const now = Date.now();
    const expiresAt = now + 24 * 60 * 60 * 1000; // 24 hours
    const messageId = `msg_${now}_${Math.random().toString(36).slice(2, 7)}`;

    const message: PersistentMessage & { expiresAt: number; deleted: boolean; type?: string } = {
      id: messageId,
      conversationId,
      senderId,
      receiverId,
      content,
      isRead: false,
      createdAt: new Date(now).toISOString(),
      expiresAt,
      deleted: false,
      type,
      replyTo: replyTo || undefined,
    };

    if (!firestore) {
      // Local fallback
      const cached = getLocalCache<PersistentMessage[]>(`${LOCAL_MESSAGES_PREFIX}${conversationId}`) || [];
      setLocalCache(`${LOCAL_MESSAGES_PREFIX}${conversationId}`, [...cached, message]);
      return message;
    }

    try {
      const msgRef = doc(firestore, `conversations/${conversationId}/messages`, messageId);
      await setDoc(msgRef, {
        ...message,
        createdAtTimestamp: now,
      });

      // Update conversation metadata
      const convRef = doc(firestore, 'conversations', conversationId);
      await setDoc(
        convRef,
        {
          id: conversationId,
          lastMessage: message,
          updatedAt: now,
        },
        { merge: true }
      );

      return message;
    } catch (err) {
      console.error('[firestoreService] sendMessage error:', err);
      return null;
    }
  },

  /**
   * Delete a message manually (replaces content with "This message was deleted")
   */
  async deleteMessage(conversationId: string, messageId: string): Promise<boolean> {
    if (!firestore) return true;
    try {
      const msgRef = doc(firestore, `conversations/${conversationId}/messages`, messageId);
      await updateDoc(msgRef, {
        deleted: true,
        deletedAt: Date.now(),
        content: 'This message was deleted',
      });
      return true;
    } catch (err) {
      console.error('[firestoreService] deleteMessage error:', err);
      return false;
    }
  },

  /**
   * Subscribe to messages in a conversation.
   * Auto-filters out messages older than 24 hours (expiresAt < Date.now()).
   */
  subscribeMessages(
    conversationId: string,
    callback: (messages: PersistentMessage[]) => void
  ): Unsubscribe {
    if (!conversationId) {
      callback([]);
      return () => {};
    }

    const cached = getLocalCache<PersistentMessage[]>(`${LOCAL_MESSAGES_PREFIX}${conversationId}`);
    if (cached) {
      const now = Date.now();
      const valid = cached.filter((m) => {
        const exp = (m as any).expiresAt;
        return !exp || exp > now;
      });
      callback(valid);
    }

    if (!firestore) {
      return () => {};
    }

    try {
      const msgsCol = collection(firestore, `conversations/${conversationId}/messages`);
      const q = query(msgsCol, orderBy('createdAtTimestamp', 'asc'));

      return onSnapshot(
        q,
        (snapshot) => {
          const list: PersistentMessage[] = [];
          const now = Date.now();

          snapshot.forEach((d) => {
            const data = d.data();
            const expiresAt = data.expiresAt || (data.createdAtTimestamp ? data.createdAtTimestamp + 24 * 60 * 60 * 1000 : Infinity);

            // Filter out expired 24h messages
            if (expiresAt > now) {
              list.push({
                id: d.id,
                conversationId: data.conversationId || conversationId,
                senderId: data.senderId,
                receiverId: data.receiverId,
                content: data.deleted ? 'This message was deleted' : data.content,
                isRead: data.isRead ?? false,
                createdAt: data.createdAt || new Date(data.createdAtTimestamp || now).toISOString(),
                replyTo: data.replyTo || undefined,
                ...(data.deleted ? { deleted: true } : {}),
                ...(data.type ? { type: data.type } : {}),
                ...(data.expiresAt ? { expiresAt: data.expiresAt } : {}),
              } as PersistentMessage);
            }
          });

          setLocalCache(`${LOCAL_MESSAGES_PREFIX}${conversationId}`, list);
          callback(list);
        },
        (error) => {
          console.warn('[firestoreService] subscribeMessages snapshot error:', error);
          if (cached) callback(cached);
        }
      );
    } catch (err) {
      console.warn('[firestoreService] subscribeMessages init error:', err);
      return () => {};
    }
  },

  /**
   * Log/notify screenshot taken in conversation
   */
  async notifyScreenshot(conversationId: string, senderId: string, receiverId: string): Promise<void> {
    await this.sendMessage(
      conversationId,
      senderId,
      receiverId,
      '📸 Screenshot taken in chat',
      undefined,
      'screenshot'
    );
  },
};
