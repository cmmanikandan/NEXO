import { create } from 'zustand';

export type NexoToastType =
  | 'match_found'
  | 'skipped'
  | 'they_left'
  | 'request_sent'
  | 'request_accepted'
  | 'new_request'
  | 'message'
  | 'error';

export interface NexoToastItem {
  id: string;
  type: NexoToastType;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  onClick?: () => void;
  duration?: number; // Duration in ms before auto-dismiss (default 2000ms)
  createdAt: number;
}

interface ToastState {
  toasts: NexoToastItem[];
  addToast: (toast: Omit<NexoToastItem, 'id' | 'createdAt'>) => string;
  removeToast: (id: string) => void;
  clearToasts: () => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  addToast: (toast) => {
    const id = 'toast_' + Math.random().toString(36).substring(2, 9);
    const newToast: NexoToastItem = {
      ...toast,
      id,
      createdAt: Date.now(),
      duration: toast.duration ?? 2000,
    };

    set((state) => {
      // Deduplicate: remove any existing toast of the same type before adding the new one.
      // This prevents spamming when the same event fires multiple times.
      const filtered = state.toasts.filter(t => t.type !== newToast.type);
      // Max 3 visible at once, newest at top
      const nextList = [newToast, ...filtered].slice(0, 3);
      return { toasts: nextList };
    });

    return id;
  },

  removeToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },

  clearToasts: () => {
    set({ toasts: [] });
  },
}));

// Convenience API for triggering NEXO toasts anywhere (all defaulted to 2 seconds / 2000ms)
export const nexoToast = {
  matchFound: (partnerName?: string) => {
    return useToastStore.getState().addToast({
      type: 'match_found',
      title: 'Match found!',
      description: partnerName
        ? `You're now chatting with ${partnerName}.`
        : "You're now chatting with someone new.",
      duration: 2000,
    });
  },

  theyLeft: () => {
    return useToastStore.getState().addToast({
      type: 'they_left',
      title: 'They left',
      description: 'Finding someone new…',
      duration: 2000,
    });
  },

  skipped: () => {
    return useToastStore.getState().addToast({
      type: 'skipped',
      title: 'Skipped',
      description: 'Finding you a new match...',
      duration: 2000,
    });
  },

  requestSent: () => {
    return useToastStore.getState().addToast({
      type: 'request_sent',
      title: 'Request sent',
      description: 'Your friend request has been sent.',
      duration: 2000,
    });
  },

  requestAccepted: (name?: string) => {
    return useToastStore.getState().addToast({
      type: 'request_accepted',
      title: "You're friends!",
      description: name 
        ? `You and ${name} can now continue chatting anytime.`
        : 'You can now continue chatting anytime.',
      duration: 2000,
    });
  },

  newRequest: (senderName: string, onView?: () => void) => {
    return useToastStore.getState().addToast({
      type: 'new_request',
      title: 'New friend request',
      description: `${senderName || 'Someone'} wants to stay connected.`,
      actionLabel: 'VIEW',
      onAction: onView,
      duration: 2000,
    });
  },

  message: (senderName: string, snippet: string, onClick?: () => void) => {
    return useToastStore.getState().addToast({
      type: 'message',
      title: 'New message',
      description: `${senderName}: ${snippet}`,
      onClick,
      duration: 2000,
    });
  },

  show: (message: string, title?: string) => {
    return useToastStore.getState().addToast({
      type: 'message',
      title: title || 'Notice',
      description: message,
      duration: 2000,
    });
  },

  info: (title: string, description: string) => {
    return useToastStore.getState().addToast({
      type: 'skipped',
      title,
      description,
      duration: 2000,
    });
  },

  success: (message: string, title?: string) => {
    return useToastStore.getState().addToast({
      type: 'request_accepted',
      title: title || 'Success',
      description: message,
      duration: 2000,
    });
  },

  error: (message?: string, title?: string) => {
    return useToastStore.getState().addToast({
      type: 'error',
      title: title || 'Something went wrong',
      description: message || 'Please try again.',
      duration: 2000,
    });
  },
};
