import { create } from 'zustand';
import {
  Friendship,
  FriendRequest,
  Conversation,
  PersistentMessage,
  NexoNotification,
  MessageReply,
  PublicProfile,
} from '@shared/types';
import { api } from '../lib/api';
import { socket } from '../lib/socket';
import { firestoreService, getConversationId } from '../lib/firestoreService';
import { watchPresence } from '../lib/firebase';
import { useAuthStore } from './useAuthStore';
import { useProfileCache } from './useProfileCache';

interface FriendPresenceInfo {
  isOnline: boolean;
  lastSeen?: number;
  state?: string;
}

interface FriendsState {
  friends: Friendship[];
  requests: FriendRequest[];
  conversations: Conversation[];
  activeMessages: Record<string, PersistentMessage[]>; // conversationId -> messages
  notifications: NexoNotification[];
  friendPresenceMap: Record<string, FriendPresenceInfo>;
  isLoadingFriends: boolean;
  isLoadingChats: boolean;

  // Realtime Subscriptions
  subscribeToFriends: (uid: string) => () => void;
  subscribeToRequests: (uid: string) => () => void;
  subscribeToMessages: (conversationId: string) => () => void;
  watchFriendPresence: (friendId: string) => () => void;

  // Actions
  fetchFriends: () => Promise<void>;
  fetchRequests: () => Promise<void>;
  sendFriendRequest: (targetUserId: string, targetProfile?: PublicProfile) => Promise<{ success: boolean; alreadyExists?: boolean; alreadyFriends?: boolean }>;
  acceptRequest: (requestId: string, fallbackPartner?: { id: string; profile: PublicProfile }) => Promise<boolean>;
  declineRequest: (requestId: string) => Promise<boolean>;
  removeFriend: (friendId: string) => Promise<boolean>;
  blockFriend: (friendId: string) => Promise<boolean>;

  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;
  sendFriendMessage: (receiverId: string, content: string, conversationId?: string, replyTo?: MessageReply) => Promise<void>;
  deleteMessage: (conversationId: string, messageId: string) => Promise<boolean>;
  sendScreenshotNotice: (conversationId: string, receiverId: string) => Promise<void>;

  fetchNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;
  markMessagesAsRead: (conversationId: string, partnerId: string) => Promise<void>;
  sendReaction: (conversationId: string, messageId: string, emoji: string, partnerId: string) => Promise<void>;

  // Socket triggers
  handleIncomingFriendMessage: (msg: PersistentMessage) => void;
  handleFriendOnlineStatus: (userId: string, isOnline: boolean) => void;
  handleNewRequest: (req: FriendRequest) => void;
  handleRequestAccepted: (friendship: Friendship) => void;
  handleNewNotification: (notif: NexoNotification) => void;
  handleMessagesRead: (conversationId: string, readBy: string) => void;
  handleReaction: (conversationId: string, messageId: string, userId: string, emoji: string) => void;
  /** Handle realtime profile update — refresh friend name/avatar everywhere */
  handleProfileUpdated: (userId: string, profile: PublicProfile) => void;
}

export const useFriendsStore = create<FriendsState>((set, get) => ({
  friends: [],
  requests: [],
  conversations: [],
  activeMessages: {},
  notifications: [],
  friendPresenceMap: {},
  isLoadingFriends: false,
  isLoadingChats: false,

  subscribeToFriends: (uid: string) => {
    set({ isLoadingFriends: true });
    // Also trigger initial API fetch as backup
    get().fetchFriends();

    const unsub = firestoreService.subscribeFriends(uid, (firestoreFriends) => {
      set((state) => {
        // Merge with existing friends, prioritizing firestore
        const map = new Map<string, Friendship>();
        state.friends.forEach((f) => map.set(f.friendId, f));
        firestoreFriends.forEach((f) => map.set(f.friendId, f));
        return {
          friends: Array.from(map.values()),
          isLoadingFriends: false,
        };
      });
    });
    return unsub;
  },

  subscribeToRequests: (uid: string) => {
    get().fetchRequests();
    const unsub = firestoreService.subscribeRequests(uid, (firestoreRequests) => {
      set((state) => {
        const map = new Map<string, FriendRequest>();
        state.requests.forEach((r) => map.set(r.id, r));
        firestoreRequests.forEach((r) => map.set(r.id, r));
        return { requests: Array.from(map.values()) };
      });
    });
    return unsub;
  },

  subscribeToMessages: (conversationId: string) => {
    return firestoreService.subscribeMessages(conversationId, (messages) => {
      set((state) => ({
        activeMessages: {
          ...state.activeMessages,
          [conversationId]: messages,
        },
      }));
    });
  },

  watchFriendPresence: (friendId: string) => {
    return watchPresence(friendId, (data) => {
      if (!data) return;
      const isOnline = data.state === 'online' || data.state === 'in_chat' || data.state === 'matching';
      const lastSeen = typeof data.lastSeen === 'number' ? data.lastSeen : undefined;
      set((state) => ({
        friendPresenceMap: {
          ...state.friendPresenceMap,
          [friendId]: {
            isOnline,
            lastSeen,
            state: data.state,
          },
        },
      }));
    });
  },

  fetchFriends: async () => {
    try {
      set({ isLoadingFriends: true });
      const res = await api.getFriends();
      // Seed profile cache with all friend profiles
      useProfileCache.getState().upsertProfiles(res.friends.map((f) => f.friend).filter(Boolean) as PublicProfile[]);
      set((state) => {
        const map = new Map<string, Friendship>();
        res.friends.forEach((f) => map.set(f.friendId, f));
        state.friends.forEach((f) => map.set(f.friendId, f));
        return { friends: Array.from(map.values()), isLoadingFriends: false };
      });
    } catch {
      set({ isLoadingFriends: false });
    }
  },

  fetchRequests: async () => {
    try {
      const res = await api.getFriendRequests();
      // Seed profile cache with sender profiles
      useProfileCache.getState().upsertProfiles(
        res.requests.map((r) => r.sender).filter(Boolean) as PublicProfile[]
      );
      set((state) => {
        const map = new Map<string, FriendRequest>();
        res.requests.forEach((r) => map.set(r.id, r));
        state.requests.forEach((r) => map.set(r.id, r));
        return { requests: Array.from(map.values()) };
      });
    } catch (err) {
      console.warn('Error fetching friend requests from API:', err);
    }
  },

  sendFriendRequest: async (targetUserId: string, targetProfile?: PublicProfile) => {
    const currentUser = useAuthStore.getState().user;
    if (!currentUser) return { success: false };

    const senderProfile: PublicProfile = {
      id: currentUser.id,
      anonymousNumber: currentUser.anonymousNumber,
      displayName: currentUser.displayName,
      avatarUrl: currentUser.avatarUrl,
      bio: currentUser.bio,
      interests: currentUser.interests,
    };

    // 1. Write to Firestore
    const fsResult = await firestoreService.sendFriendRequest(
      currentUser.id,
      targetUserId,
      senderProfile,
      targetProfile
    );

    if (fsResult.alreadyFriends) {
      return { success: false, alreadyFriends: true };
    }
    if (fsResult.alreadyExists) {
      return { success: false, alreadyExists: true };
    }

    // 2. Notify socket & backend API as best-effort
    try {
      api.sendFriendRequest(targetUserId).catch(() => {});
      socket.emit('friend:sendRequest', { targetUserId });
    } catch {
      // ignore
    }

    return { success: true };
  },

  acceptRequest: async (requestId: string, fallbackPartner?: { id: string; profile: PublicProfile }) => {
    const currentUser = useAuthStore.getState().user;
    if (!currentUser) return false;

    const acceptorProfile: PublicProfile = {
      id: currentUser.id,
      anonymousNumber: currentUser.anonymousNumber,
      displayName: currentUser.displayName,
      avatarUrl: currentUser.avatarUrl,
      bio: currentUser.bio,
      interests: currentUser.interests,
    };

    try {
      // 1. Firestore accept & batch friendship creation
      const res = await firestoreService.acceptFriendRequest(requestId, acceptorProfile, fallbackPartner);

      // 2. Also inform API and Socket
      api.acceptFriendRequest(requestId).catch(() => {});
      socket.emit('friend:respondRequest', { requestId, accept: true });

      set((state) => ({
        requests: state.requests.filter((r) => r.id !== requestId),
        ...(res.friendship ? { friends: [res.friendship, ...state.friends] } : {}),
      }));

      get().fetchFriends();
      get().fetchConversations();
      return true;
    } catch (err) {
      console.error('Error accepting friend request:', err);
      return false;
    }
  },

  declineRequest: async (requestId: string) => {
    try {
      await firestoreService.declineFriendRequest(requestId);
      api.declineFriendRequest(requestId).catch(() => {});
      socket.emit('friend:respondRequest', { requestId, accept: false });
      set((state) => ({
        requests: state.requests.filter((r) => r.id !== requestId),
      }));
      return true;
    } catch (err) {
      console.error('Error declining request:', err);
      return false;
    }
  },

  removeFriend: async (friendId: string) => {
    const currentUser = useAuthStore.getState().user;
    if (!currentUser) return false;

    try {
      await firestoreService.removeFriend(currentUser.id, friendId);
      set((state) => ({
        friends: state.friends.filter((f) => f.friendId !== friendId),
      }));
      return true;
    } catch (err) {
      console.error('Error removing friend:', err);
      return false;
    }
  },

  blockFriend: async (friendId: string) => {
    const currentUser = useAuthStore.getState().user;
    if (!currentUser) return false;

    try {
      await firestoreService.blockUser(currentUser.id, friendId);
      socket.emit('user:block', { targetUserId: friendId });
      set((state) => ({
        friends: state.friends.filter((f) => f.friendId !== friendId),
      }));
      return true;
    } catch (err) {
      console.error('Error blocking friend:', err);
      return false;
    }
  },

  fetchConversations: async () => {
    try {
      set({ isLoadingChats: true });
      const res = await api.getConversations();
      // Seed profile cache with conversation partner profiles
      useProfileCache.getState().upsertProfiles(
        res.conversations.map((c) => c.friend).filter(Boolean) as PublicProfile[]
      );
      set({ conversations: res.conversations, isLoadingChats: false });
    } catch (err) {
      console.warn('Error fetching conversations:', err);
      set({ isLoadingChats: false });
    }
  },

  fetchMessages: async (conversationId: string) => {
    try {
      const res = await api.getMessages(conversationId);
      set((state) => ({
        activeMessages: {
          ...state.activeMessages,
          [conversationId]: res.messages,
        },
      }));
    } catch (err) {
      console.warn('Error fetching messages from API:', err);
    }
  },

  sendFriendMessage: async (
    receiverId: string,
    content: string,
    conversationId?: string,
    replyTo?: MessageReply
  ) => {
    const currentUser = useAuthStore.getState().user;
    if (!currentUser) return;

    const convId = conversationId || getConversationId(currentUser.id, receiverId);

    // 1. Write message to Firestore (with 24h auto-expiry & real-time snapshot)
    await firestoreService.sendMessage(
      convId,
      currentUser.id,
      receiverId,
      content,
      replyTo
    );

    // 2. Also emit to socket for instant delivery
    socket.emit('friend:send', { receiverId, content, conversationId: convId, replyTo });
  },

  deleteMessage: async (conversationId: string, messageId: string) => {
    const success = await firestoreService.deleteMessage(conversationId, messageId);
    if (success) {
      set((state) => {
        const msgs = state.activeMessages[conversationId] || [];
        return {
          activeMessages: {
            ...state.activeMessages,
            [conversationId]: msgs.map((m) =>
              m.id === messageId ? { ...m, content: 'This message was deleted', deleted: true } : m
            ),
          },
        };
      });
    }
    return success;
  },

  sendScreenshotNotice: async (conversationId: string, receiverId: string) => {
    const currentUser = useAuthStore.getState().user;
    if (!currentUser) return;
    await firestoreService.notifyScreenshot(conversationId, currentUser.id, receiverId);
  },

  fetchNotifications: async () => {
    try {
      const res = await api.getNotifications();
      set({ notifications: res.notifications });
    } catch (err) {
      console.warn('Error fetching notifications:', err);
    }
  },

  markNotificationRead: async (id: string) => {
    try {
      await api.markNotificationRead(id);
      set((state) => ({
        notifications: state.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      }));
    } catch (err) {
      console.warn('Error marking notification read:', err);
    }
  },

  handleIncomingFriendMessage: (msg: PersistentMessage) => {
    set((state) => {
      const convMsgs = state.activeMessages[msg.conversationId] || [];
      if (convMsgs.some((m) => m.id === msg.id)) {
        return state;
      }
      const updatedMessages = [...convMsgs, msg];

      const updatedConvs = state.conversations.map((c) => {
        if (c.id === msg.conversationId) {
          return {
            ...c,
            lastMessage: msg,
            updatedAt: msg.createdAt,
            unreadCount: c.unreadCount + 1,
          };
        }
        return c;
      });

      return {
        activeMessages: {
          ...state.activeMessages,
          [msg.conversationId]: updatedMessages,
        },
        conversations: updatedConvs,
      };
    });
  },

  handleFriendOnlineStatus: (userId: string, isOnline: boolean) => {
    set((state) => ({
      friends: state.friends.map((f) => (f.friendId === userId ? { ...f, isOnline } : f)),
      friendPresenceMap: {
        ...state.friendPresenceMap,
        [userId]: {
          ...state.friendPresenceMap[userId],
          isOnline,
        },
      },
    }));
  },

  handleNewRequest: (req: FriendRequest) => {
    set((state) => {
      if (state.requests.some((r) => r.id === req.id)) return state;
      return { requests: [req, ...state.requests] };
    });
  },

  handleRequestAccepted: (friendship: Friendship) => {
    set((state) => {
      if (state.friends.some((f) => f.friendId === friendship.friendId)) return state;
      return { friends: [friendship, ...state.friends] };
    });
    get().fetchConversations();
  },

  handleNewNotification: (notif: NexoNotification) => {
    set((state) => ({
      notifications: [notif, ...state.notifications],
    }));
  },

  markMessagesAsRead: async (conversationId: string, partnerId: string) => {
    // 1. Mark incoming messages as read in local state
    set((state) => {
      const msgs = state.activeMessages[conversationId] || [];
      const updated = msgs.map((m) => (m.senderId === partnerId ? { ...m, isRead: true } : m));
      const convs = state.conversations.map((c) =>
        c.id === conversationId ? { ...c, unreadCount: 0 } : c
      );
      return {
        activeMessages: {
          ...state.activeMessages,
          [conversationId]: updated,
        },
        conversations: convs,
      };
    });

    // 2. Emit to socket for live realtime partner tick update (✓ -> ✓✓)
    socket.emit('friend:markRead', { conversationId, partnerId });

    // 3. Inform API
    api.markMessagesAsRead(conversationId).catch(() => {});
  },

  sendReaction: async (conversationId: string, messageId: string, emoji: string, partnerId: string) => {
    socket.emit('friend:reaction', { conversationId, messageId, emoji, partnerId });
  },

  handleMessagesRead: (conversationId: string, readBy: string) => {
    // When the friend reads our messages, update all our sent messages to isRead = true (✓ -> ✓✓ purple)
    set((state) => {
      const msgs = state.activeMessages[conversationId] || [];
      const updated = msgs.map((m) =>
        m.receiverId === readBy || m.senderId !== readBy ? { ...m, isRead: true } : m
      );
      return {
        activeMessages: {
          ...state.activeMessages,
          [conversationId]: updated,
        },
      };
    });
  },

  handleReaction: (conversationId: string, messageId: string, userId: string, emoji: string) => {
    set((state) => {
      const msgs = state.activeMessages[conversationId] || [];
      const updated = msgs.map((m) => {
        if (m.id === messageId) {
          const reactions = { ...(m.reactions || {}), [userId]: emoji };
          return { ...m, reactions };
        }
        return m;
      });
      return {
        activeMessages: {
          ...state.activeMessages,
          [conversationId]: updated,
        },
      };
    });
  },

  /**
   * Handle realtime profile update from socket.
   * Updates the profile cache (which auto-refreshes all subscribed UI),
   * AND updates the frozen friend/conversation snapshot so list items
   * also reflect the new name without a full refetch.
   */
  handleProfileUpdated: (userId: string, profile: PublicProfile) => {
    // 1. Update the centralized cache — this triggers re-renders in all components using useProfile()
    useProfileCache.getState().upsertProfile(profile);

    // 2. Also update the frozen friend snapshot so list re-renders
    set((state) => {
      const updatedFriends = state.friends.map((f) =>
        f.friendId === userId
          ? { ...f, friend: profile }
          : f
      );

      const updatedConversations = state.conversations.map((c) =>
        c.friend.id === userId
          ? { ...c, friend: profile }
          : c
      );

      const updatedRequests = state.requests.map((r) =>
        r.senderId === userId && r.sender
          ? { ...r, sender: profile }
          : r
      );

      return {
        friends: updatedFriends,
        conversations: updatedConversations,
        requests: updatedRequests,
      };
    });
  },
}));
