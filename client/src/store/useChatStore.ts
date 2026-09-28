import { create } from 'zustand';
import { PublicProfile, TemporaryMessage, MessageReply } from '@shared/types';
import { socket } from '../lib/socket';
import { useAuthStore, registerWithSocket } from './useAuthStore';

export type RandomChatStatus = 'idle' | 'matching' | 'in_chat' | 'partner_left';

interface ChatState {
  status: RandomChatStatus;
  partner: PublicProfile | null;
  roomId: string | null;
  messages: TemporaryMessage[];
  isPartnerTyping: boolean;
  partnerLeftReason: 'next' | 'disconnected' | 'left' | null;

  startMatching: () => void;
  cancelMatching: () => void;
  sendTemporaryMessage: (content: string, replyTo?: MessageReply) => void;
  setTyping: (isTyping: boolean) => void;
  nextPerson: () => void;
  leaveChat: () => void;
  resetRandomChat: () => void;
  sendReaction: (messageId: string, emoji: string) => void;

  // Socket event triggers
  handleMatchFound: (data: { roomId: string; partner: PublicProfile }) => void;
  handleIncomingMessage: (msg: TemporaryMessage) => void;
  handlePartnerTyping: (data: { senderId: string; isTyping: boolean }) => void;
  handlePartnerLeft: (reason: 'next' | 'disconnected' | 'left') => void;
  handleReaction: (data: { messageId: string; userId: string; emoji: string }) => void;
  /** Live update partner's display_name / avatar if they rename mid-session */
  updatePartnerProfile: (profile: PublicProfile) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  status: 'idle',
  partner: null,
  roomId: null,
  messages: [],
  isPartnerTyping: false,
  partnerLeftReason: null,

  startMatching: () => {
    // Clear any previous temporary messages completely
    set({
      status: 'matching',
      partner: null,
      roomId: null,
      messages: [],
      isPartnerTyping: false,
      partnerLeftReason: null,
    });

    if (!socket.connected) {
      socket.connect();
    }
    const userState = useAuthStore.getState();
    if (userState.user) {
      registerWithSocket(userState.user, userState.token);
    }

    socket.emit('match:start');
  },

  cancelMatching: () => {
    socket.emit('match:cancel');
    set({ status: 'idle' });
  },

  sendTemporaryMessage: (content: string, replyTo?: MessageReply) => {
    const { roomId } = get();
    if (!roomId || !content.trim()) return;

    socket.emit('chat:send', { roomId, content: content.trim(), replyTo });
  },

  setTyping: (isTyping: boolean) => {
    const { roomId } = get();
    if (roomId) {
      socket.emit('chat:typing', { roomId, isTyping });
    }
  },

  nextPerson: () => {
    const { roomId } = get();
    // 1. Immediately wipe previous temporary messages
    // 2. Put status to 'matching'
    set({
      status: 'matching',
      partner: null,
      roomId: null,
      messages: [],
      isPartnerTyping: false,
      partnerLeftReason: null,
    });

    if (roomId) {
      socket.emit('chat:next', { roomId });
    } else {
      socket.emit('match:start');
    }
  },

  leaveChat: () => {
    const { roomId } = get();
    if (roomId) {
      socket.emit('chat:leave', { roomId });
    }
    // Wipe everything
    set({
      status: 'idle',
      partner: null,
      roomId: null,
      messages: [],
      isPartnerTyping: false,
      partnerLeftReason: null,
    });
  },

  resetRandomChat: () => {
    set({
      status: 'matching',
      partner: null,
      roomId: null,
      messages: [],
      isPartnerTyping: false,
      partnerLeftReason: null,
    });
  },

  handleMatchFound: ({ roomId, partner }) => {
    set({
      status: 'in_chat',
      roomId,
      partner,
      messages: [],
      isPartnerTyping: false,
      partnerLeftReason: null,
    });
  },

  handleIncomingMessage: (msg: TemporaryMessage) => {
    set((state) => ({
      messages: [...state.messages, msg],
    }));
  },

  handlePartnerTyping: ({ isTyping }) => {
    set({ isPartnerTyping: isTyping });
  },

  handlePartnerLeft: (reason) => {
    set({
      status: 'partner_left',
      partnerLeftReason: reason,
      isPartnerTyping: false,
    });
  },

  sendReaction: (messageId: string, emoji: string) => {
    const { roomId } = get();
    const currentUser = useAuthStore.getState().user;
    if (!currentUser) return;

    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId
          ? { ...m, reactions: { ...(m.reactions || {}), [currentUser.id]: emoji } }
          : m
      ),
    }));

    if (roomId) {
      socket.emit('chat:reaction', { roomId, messageId, emoji });
    }
  },

  handleReaction: ({ messageId, userId, emoji }) => {
    set((state) => ({
      messages: state.messages.map((m) =>
        m.id === messageId
          ? { ...m, reactions: { ...(m.reactions || {}), [userId]: emoji } }
          : m
      ),
    }));
  },

  updatePartnerProfile: (profile: PublicProfile) => {
    set((state) => {
      if (!state.partner || state.partner.id !== profile.id) return state;
      return { partner: { ...state.partner, ...profile } };
    });
  },
}));
