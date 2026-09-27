import { create } from 'zustand';
import { Friendship, FriendRequest, Conversation, PersistentMessage, NexoNotification, MessageReply } from '@shared/types';
import { api } from '../lib/api';
import { socket } from '../lib/socket';

interface FriendsState {
  friends: Friendship[];
  requests: FriendRequest[];
  conversations: Conversation[];
  activeMessages: Record<string, PersistentMessage[]>; // conversationId -> messages
  notifications: NexoNotification[];
  isLoadingFriends: boolean;
  isLoadingChats: boolean;

  fetchFriends: () => Promise<void>;
  fetchRequests: () => Promise<void>;
  sendFriendRequest: (targetUserId: string) => Promise<boolean>;
  acceptRequest: (requestId: string) => Promise<boolean>;
  declineRequest: (requestId: string) => Promise<boolean>;

  fetchConversations: () => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;
  sendFriendMessage: (receiverId: string, content: string, conversationId?: string, replyTo?: MessageReply) => Promise<void>;

  fetchNotifications: () => Promise<void>;
  markNotificationRead: (id: string) => Promise<void>;

  // Socket triggers
  handleIncomingFriendMessage: (msg: PersistentMessage) => void;
  handleFriendOnlineStatus: (userId: string, isOnline: boolean) => void;
  handleNewRequest: (req: FriendRequest) => void;
  handleRequestAccepted: (friendship: Friendship) => void;
  handleNewNotification: (notif: NexoNotification) => void;
}

export const useFriendsStore = create<FriendsState>((set, get) => ({
  friends: [],
  requests: [],
  conversations: [],
  activeMessages: {},
  notifications: [],
  isLoadingFriends: false,
  isLoadingChats: false,

  fetchFriends: async () => {
    try {
      set({ isLoadingFriends: true });
      const res = await api.getFriends();
      set({ friends: res.friends, isLoadingFriends: false });
    } catch (err) {
      console.error('Error fetching friends:', err);
      set({ isLoadingFriends: false });
    }
  },

  fetchRequests: async () => {
    try {
      const res = await api.getFriendRequests();
      set({ requests: res.requests });
    } catch (err) {
      console.error('Error fetching friend requests:', err);
    }
  },

  sendFriendRequest: async (targetUserId: string) => {
    try {
      await api.sendFriendRequest(targetUserId);
      socket.emit('friend:sendRequest', { targetUserId });
      return true;
    } catch (err) {
      console.error('Error sending friend request:', err);
      return false;
    }
  },

  acceptRequest: async (requestId: string) => {
    try {
      await api.acceptFriendRequest(requestId);
      socket.emit('friend:respondRequest', { requestId, accept: true });
      set(state => ({
        requests: state.requests.filter(r => r.id !== requestId)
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
      await api.declineFriendRequest(requestId);
      socket.emit('friend:respondRequest', { requestId, accept: false });
      set(state => ({
        requests: state.requests.filter(r => r.id !== requestId)
      }));
      return true;
    } catch (err) {
      console.error('Error declining request:', err);
      return false;
    }
  },

  fetchConversations: async () => {
    try {
      set({ isLoadingChats: true });
      const res = await api.getConversations();
      set({ conversations: res.conversations, isLoadingChats: false });
    } catch (err) {
      console.error('Error fetching conversations:', err);
      set({ isLoadingChats: false });
    }
  },

  fetchMessages: async (conversationId: string) => {
    try {
      const res = await api.getMessages(conversationId);
      set(state => ({
        activeMessages: {
          ...state.activeMessages,
          [conversationId]: res.messages,
        }
      }));
    } catch (err) {
      console.error('Error fetching messages:', err);
    }
  },

  sendFriendMessage: async (receiverId: string, content: string, conversationId?: string, replyTo?: MessageReply) => {
    socket.emit('friend:send', { receiverId, content, conversationId, replyTo });
  },

  fetchNotifications: async () => {
    try {
      const res = await api.getNotifications();
      set({ notifications: res.notifications });
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  },

  markNotificationRead: async (id: string) => {
    try {
      await api.markNotificationRead(id);
      set(state => ({
        notifications: state.notifications.map(n => n.id === id ? { ...n, isRead: true } : n)
      }));
    } catch (err) {
      console.error('Error marking notification read:', err);
    }
  },

  handleIncomingFriendMessage: (msg: PersistentMessage) => {
    set(state => {
      const convMsgs = state.activeMessages[msg.conversationId] || [];
      const updatedMessages = [...convMsgs, msg];

      // Update conversations list last message
      const updatedConvs = state.conversations.map(c => {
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
    set(state => ({
      friends: state.friends.map(f => f.friendId === userId ? { ...f, isOnline } : f)
    }));
  },

  handleNewRequest: (req: FriendRequest) => {
    set(state => ({
      requests: [req, ...state.requests]
    }));
  },

  handleRequestAccepted: (friendship: Friendship) => {
    set(state => ({
      friends: [friendship, ...state.friends]
    }));
    get().fetchConversations();
  },

  handleNewNotification: (notif: NexoNotification) => {
    set(state => ({
      notifications: [notif, ...state.notifications]
    }));
  },
}));
