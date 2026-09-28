import {
  UserProfile,
  PublicProfile,
  Friendship,
  FriendRequest,
  PersistentMessage,
  Conversation,
  BlockedUser,
  UserReport,
  NexoNotification,
  MessageReply
} from '@shared/types';
import { v4 as uuidv4 } from 'uuid';

class MemoryDatabase {
  public users: Map<string, { id: string; firebaseUid: string; anonymousNumber: number; createdAt: string; lastSeenAt: string; termsAccepted?: boolean; termsVersion?: string; termsAcceptedAt?: string }> = new Map();
  public profiles: Map<string, UserProfile> = new Map();
  public friendships: Map<string, Friendship> = new Map();
  public friendRequests: Map<string, FriendRequest> = new Map();
  public conversations: Map<string, Conversation> = new Map();
  public messages: Map<string, PersistentMessage[]> = new Map(); // conversationId -> messages
  public blockedUsers: Map<string, BlockedUser> = new Map();
  public reports: Map<string, UserReport> = new Map();
  public notifications: Map<string, NexoNotification[]> = new Map(); // userId -> notifications

  private anonymousCounter = 4820;

  // Initialize with seed data for demo/testing
  constructor() {
    this.seedDemoData();
  }

  private seedDemoData() {
    const demoUsers = [
      {
        id: 'u-demo-1',
        name: 'Anonymous #3912',
        num: 3912,
        avatar: 'avatar-2',
        bio: 'Avid gamer & chill lo-fi music lover.',
        interests: ['Gaming', 'Music', 'Movies']
      },
      {
        id: 'u-demo-2',
        name: 'Anonymous #5104',
        num: 5104,
        avatar: 'avatar-3',
        bio: 'Explorer of ideas and traveler.',
        interests: ['Travel', 'Art', 'Food']
      },
      {
        id: 'u-demo-3',
        name: 'Anonymous #8291',
        num: 8291,
        avatar: 'avatar-4',
        bio: 'Tech enthusiast & night coder.',
        interests: ['Coding', 'Gaming', 'Tech']
      }
    ];

    demoUsers.forEach(u => {
      this.users.set(u.id, {
        id: u.id,
        firebaseUid: `fb-${u.id}`,
        anonymousNumber: u.num,
        createdAt: new Date().toISOString(),
        lastSeenAt: new Date().toISOString(),
      });

      this.profiles.set(u.id, {
        id: u.id,
        anonymousNumber: u.num,
        displayName: u.name,
        avatarUrl: u.avatar,
        bio: u.bio,
        interests: u.interests,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    });
  }

  // --- Users & Profiles ---
  getProfileByFirebaseUid(firebaseUid: string): UserProfile | null {
    for (const [userId, user] of this.users.entries()) {
      if (user.firebaseUid === firebaseUid) {
        return this.profiles.get(userId) || null;
      }
    }
    return null;
  }

  getProfileById(userId: string): UserProfile | null {
    return this.profiles.get(userId) || null;
  }

  getPublicProfile(userId: string): PublicProfile | null {
    const profile = this.profiles.get(userId);
    if (!profile) return null;
    return {
      id: profile.id,
      anonymousNumber: profile.anonymousNumber,
      displayName: profile.displayName,
      avatarUrl: profile.avatarUrl,
      bio: profile.bio,
      interests: profile.interests,
    };
  }

  createOrGetUser(firebaseUid: string): UserProfile {
    const existing = this.getProfileByFirebaseUid(firebaseUid);
    if (existing) return existing;

    const id = uuidv4();
    this.anonymousCounter += 1;
    const anonNum = this.anonymousCounter;
    const displayName = `Anonymous #${anonNum}`;
    const avatarUrl = `avatar-${(anonNum % 8) + 1}`;
    const now = new Date().toISOString();

    this.users.set(id, {
      id,
      firebaseUid,
      anonymousNumber: anonNum,
      termsAccepted: true,
      termsVersion: '2026-09-01',
      termsAcceptedAt: now,
      createdAt: now,
      lastSeenAt: now,
    });

    const newProfile: UserProfile = {
      id,
      anonymousNumber: anonNum,
      displayName,
      avatarUrl,
      bio: 'Just here to meet interesting people.',
      interests: ['Gaming', 'Music'],
      termsAccepted: true,
      termsVersion: '2026-09-01',
      termsAcceptedAt: now,
      createdAt: now,
      updatedAt: now,
    };

    this.profiles.set(id, newProfile);
    return newProfile;
  }

  updateProfile(userId: string, data: Partial<Pick<UserProfile, 'displayName' | 'avatarUrl' | 'bio' | 'interests'>>): UserProfile | null {
    const profile = this.profiles.get(userId);
    if (!profile) return null;

    const updated: UserProfile = {
      ...profile,
      displayName: data.displayName !== undefined ? data.displayName : profile.displayName,
      avatarUrl: data.avatarUrl !== undefined ? data.avatarUrl : profile.avatarUrl,
      bio: data.bio !== undefined ? data.bio : profile.bio,
      interests: data.interests !== undefined ? data.interests : profile.interests,
      updatedAt: new Date().toISOString(),
    };

    this.profiles.set(userId, updated);
    return updated;
  }

  // --- Friendships ---
  getFriendships(userId: string): Friendship[] {
    const list: Friendship[] = [];
    for (const friendship of this.friendships.values()) {
      if (friendship.userId === userId && friendship.status === 'active') {
        const friendProfile = this.getPublicProfile(friendship.friendId);
        if (friendProfile) {
          list.push({
            ...friendship,
            friend: friendProfile,
          });
        }
      }
    }
    return list;
  }

  areFriends(userA: string, userB: string): boolean {
    for (const f of this.friendships.values()) {
      if ((f.userId === userA && f.friendId === userB) || (f.userId === userB && f.friendId === userA)) {
        return f.status === 'active';
      }
    }
    return false;
  }

  createFriendship(userA: string, userB: string) {
    const now = new Date().toISOString();
    const idA = uuidv4();
    const idB = uuidv4();

    const profileB = this.getPublicProfile(userB);
    const profileA = this.getPublicProfile(userA);

    if (profileB) {
      this.friendships.set(`${userA}_${userB}`, {
        id: idA,
        userId: userA,
        friendId: userB,
        friend: profileB,
        status: 'active',
        createdAt: now,
      });
    }

    if (profileA) {
      this.friendships.set(`${userB}_${userA}`, {
        id: idB,
        userId: userB,
        friendId: userA,
        friend: profileA,
        status: 'active',
        createdAt: now,
      });
    }

    // Also ensure conversation exists
    this.getOrCreateConversation(userA, userB);
  }

  // --- Friend Requests ---
  sendFriendRequest(senderId: string, receiverId: string): FriendRequest {
    // Check existing
    for (const req of this.friendRequests.values()) {
      if (req.senderId === senderId && req.receiverId === receiverId && req.status === 'pending') {
        return req;
      }
    }

    const id = uuidv4();
    const req: FriendRequest = {
      id,
      senderId,
      receiverId,
      sender: this.getPublicProfile(senderId) || undefined,
      receiver: this.getPublicProfile(receiverId) || undefined,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    this.friendRequests.set(id, req);

    // Create notification for receiver
    this.createNotification(
      receiverId,
      'friend_request',
      'New Friend Request',
      `${req.sender?.displayName || 'Someone'} sent you a friend request.`,
      { requestId: id, senderId }
    );

    return req;
  }

  getFriendRequests(receiverId: string): FriendRequest[] {
    const list: FriendRequest[] = [];
    for (const req of this.friendRequests.values()) {
      if (req.receiverId === receiverId && req.status === 'pending') {
        req.sender = this.getPublicProfile(req.senderId) || undefined;
        list.push(req);
      }
    }
    return list;
  }

  respondFriendRequest(requestId: string, accept: boolean): FriendRequest | null {
    const req = this.friendRequests.get(requestId);
    if (!req) return null;

    req.status = accept ? 'accepted' : 'declined';
    if (accept) {
      this.createFriendship(req.senderId, req.receiverId);

      this.createNotification(
        req.senderId,
        'friend_accepted',
        'Friend Request Accepted',
        `${this.getPublicProfile(req.receiverId)?.displayName || 'A stranger'} accepted your friend request!`,
        { friendId: req.receiverId }
      );
    }

    return req;
  }

  // --- Persistent Conversations & Messages ---
  getOrCreateConversation(userA: string, userB: string): Conversation {
    const [u1, u2] = [userA, userB].sort();
    const key = `conv_${u1}_${u2}`;

    let conv = this.conversations.get(key);
    if (!conv) {
      conv = {
        id: key,
        friend: this.getPublicProfile(userB)!,
        unreadCount: 0,
        updatedAt: new Date().toISOString(),
      };
      this.conversations.set(key, conv);
      this.messages.set(key, []);
    }
    return conv;
  }

  getConversations(userId: string): Conversation[] {
    const convs: Conversation[] = [];
    for (const [key, conv] of this.conversations.entries()) {
      const parts = key.replace('conv_', '').split('_');
      if (parts.includes(userId)) {
        const partnerId = parts[0] === userId ? parts[1] : parts[0];
        const partnerProfile = this.getPublicProfile(partnerId);
        if (partnerProfile) {
          const rawMsgs = this.messages.get(conv.id) || [];
          const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
          const msgs = rawMsgs.filter(m => new Date(m.createdAt).getTime() >= oneDayAgo);
          if (msgs.length !== rawMsgs.length) {
            this.messages.set(conv.id, msgs);
          }
          const lastMsg = msgs.length > 0 ? msgs[msgs.length - 1] : undefined;
          const unreadCount = msgs.filter(m => m.receiverId === userId && !m.isRead).length;

          convs.push({
            id: conv.id,
            friend: partnerProfile,
            lastMessage: lastMsg,
            unreadCount,
            updatedAt: lastMsg ? lastMsg.createdAt : conv.updatedAt,
          });
        }
      }
    }
    return convs.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }

  addPersistentMessage(conversationId: string, senderId: string, receiverId: string, content: string, imageUrl?: string, replyTo?: MessageReply): PersistentMessage {
    const msgs = this.messages.get(conversationId) || [];
    const msg: PersistentMessage = {
      id: uuidv4(),
      conversationId,
      senderId,
      receiverId,
      content,
      imageUrl,
      isRead: false,
      createdAt: new Date().toISOString(),
      replyTo,
    };
    msgs.push(msg);
    this.messages.set(conversationId, msgs);

    // Update conversation timestamp
    const conv = this.conversations.get(conversationId);
    if (conv) {
      conv.updatedAt = msg.createdAt;
      conv.lastMessage = msg;
    }

    // Add notification
    this.createNotification(
      receiverId,
      'friend_message',
      `Message from ${this.getPublicProfile(senderId)?.displayName || 'Friend'}`,
      content.slice(0, 80),
      { conversationId, senderId }
    );

    return msg;
  }

  removeFriend(userId: string, friendId: string): boolean {
    this.friendships.delete(`${userId}_${friendId}`);
    this.friendships.delete(`${friendId}_${userId}`);
    return true;
  }

  deletePersistentMessage(conversationId: string, messageId: string, userId: string, forEveryone: boolean): boolean {
    const msgs = this.messages.get(conversationId) || [];
    const msg = msgs.find(m => m.id === messageId);
    if (!msg) return false;
    if (forEveryone) {
      msg.deleted = true;
      msg.deletedForEveryone = true;
      msg.content = 'This message was deleted';
    } else {
      if (!msg.deletedFor) msg.deletedFor = [];
      if (!msg.deletedFor.includes(userId)) msg.deletedFor.push(userId);
    }
    return true;
  }

  deletePersistentMessages(conversationId: string, messageIds: string[], userId: string, forEveryone: boolean): boolean {
    let changed = false;
    for (const id of messageIds) {
      if (this.deletePersistentMessage(conversationId, id, userId, forEveryone)) {
        changed = true;
      }
    }
    return changed;
  }

  getMessages(conversationId: string, limit = 50, userId?: string): PersistentMessage[] {
    const msgs = this.messages.get(conversationId) || [];
    const oneDayAgo = Date.now() - 24 * 60 * 60 * 1000;
    const recentMsgs = msgs
      .filter(m => new Date(m.createdAt).getTime() >= oneDayAgo)
      .filter(m => !(userId && m.deletedFor && m.deletedFor.includes(userId)))
      .map(m => ({
        ...m,
        expiresAt: m.expiresAt || (new Date(m.createdAt).getTime() + 24 * 60 * 60 * 1000),
      }));

    if (recentMsgs.length !== msgs.length) {
      this.messages.set(conversationId, recentMsgs);
    }
    return recentMsgs.slice(-limit);
  }

  markMessagesAsRead(conversationId: string, userId: string) {
    const msgs = this.messages.get(conversationId) || [];
    msgs.forEach(m => {
      if (m.receiverId === userId) {
        m.isRead = true;
      }
    });
  }

  // --- Blocked Users ---
  blockUser(blockerId: string, blockedId: string): BlockedUser {
    const key = `${blockerId}_${blockedId}`;
    const blocked: BlockedUser = {
      id: uuidv4(),
      blockerId,
      blockedId,
      blockedUser: this.getPublicProfile(blockedId) || undefined,
      createdAt: new Date().toISOString(),
    };
    this.blockedUsers.set(key, blocked);

    // Also deactivate friendship if exists
    this.friendships.delete(`${blockerId}_${blockedId}`);
    this.friendships.delete(`${blockedId}_${blockerId}`);

    return blocked;
  }

  unblockUser(blockerId: string, blockedId: string): boolean {
    return this.blockedUsers.delete(`${blockerId}_${blockedId}`);
  }

  isBlocked(userA: string, userB: string): boolean {
    return this.blockedUsers.has(`${userA}_${userB}`) || this.blockedUsers.has(`${userB}_${userA}`);
  }

  getBlockedUsers(blockerId: string): BlockedUser[] {
    const list: BlockedUser[] = [];
    for (const b of this.blockedUsers.values()) {
      if (b.blockerId === blockerId) {
        b.blockedUser = this.getPublicProfile(b.blockedId) || undefined;
        list.push(b);
      }
    }
    return list;
  }

  // --- Reports ---
  createReport(reporterId: string, reportedId: string, reason: any, description?: string): UserReport {
    const report: UserReport = {
      id: uuidv4(),
      reporterId,
      reportedId,
      reason,
      description,
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    this.reports.set(report.id, report);
    return report;
  }

  // --- Notifications ---
  createNotification(userId: string, type: any, title: string, message: string, data?: Record<string, any>): NexoNotification {
    const userNotifs = this.notifications.get(userId) || [];
    const notif: NexoNotification = {
      id: uuidv4(),
      userId,
      type,
      title,
      message,
      data,
      isRead: false,
      createdAt: new Date().toISOString(),
    };
    userNotifs.unshift(notif);
    this.notifications.set(userId, userNotifs);
    return notif;
  }

  getNotifications(userId: string): NexoNotification[] {
    return this.notifications.get(userId) || [];
  }

  markNotificationAsRead(userId: string, notifId: string): boolean {
    const list = this.notifications.get(userId) || [];
    const notif = list.find(n => n.id === notifId);
    if (notif) {
      notif.isRead = true;
      return true;
    }
    return false;
  }

  acceptTerms(userId: string, termsVersion = '2026-09-01'): boolean {
    const profile = this.profiles.get(userId);
    if (profile) {
      profile.termsAccepted = true;
      profile.termsVersion = termsVersion;
      profile.termsAcceptedAt = new Date().toISOString();
      return true;
    }
    return false;
  }

  getTermsStatus(userId: string, currentVersion = '2026-09-01'): { accepted: boolean; isAccepted: boolean; currentVersion: string; termsVersion?: string; userVersion?: string; acceptedAt?: string } {
    const profile = this.profiles.get(userId);
    return {
      accepted: true,
      isAccepted: true,
      currentVersion,
      termsVersion: profile?.termsVersion || currentVersion,
      userVersion: profile?.termsVersion || currentVersion,
      acceptedAt: profile?.termsAcceptedAt || new Date().toISOString(),
    };
  }
}

export const memoryDb = new MemoryDatabase();
