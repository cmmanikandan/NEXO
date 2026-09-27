import { create } from 'zustand';
import { UserProfile, PublicProfile } from '@shared/types';
import { getAnonymousToken } from '../lib/firebase';
import { api } from '../lib/api';
import { socket } from '../lib/socket';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  hasCompletedOnboarding: boolean;
  onlineCount: number;

  initAuth: () => Promise<void>;
  updateProfile: (data: Partial<Pick<UserProfile, 'displayName' | 'avatarUrl' | 'bio' | 'interests'>>) => Promise<void>;
  completeOnboarding: () => void;
  setOnlineCount: (count: number) => void;
}

export function registerWithSocket(profile: UserProfile | null, token: string | null) {
  if (!profile) return;
  if (!socket.connected) {
    socket.connect();
  }
  const publicProf: PublicProfile = {
    id: profile.id,
    anonymousNumber: profile.anonymousNumber,
    displayName: profile.displayName,
    avatarUrl: profile.avatarUrl,
    bio: profile.bio,
    interests: profile.interests,
  };
  socket.emit('user:init', { token: token || 'anon', userProfile: publicProf });
}

// Auto re-register profile whenever socket connects/reconnects
socket.on('connect', () => {
  const currentUser = useAuthStore.getState().user;
  const currentToken = useAuthStore.getState().token;
  if (currentUser) {
    registerWithSocket(currentUser, currentToken);
  }
});

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isInitialized: false,
  hasCompletedOnboarding: localStorage.getItem('nexo_onboarded') === 'true',
  onlineCount: 1,

  initAuth: async () => {
    try {
      set({ isLoading: true });

      // 1. Get anonymous token (Firebase Anonymous Auth)
      const { token } = await getAnonymousToken();
      api.setToken(token);

      // 2. Fetch or create profile on backend
      const res = await api.getProfile();
      let profile = res.profile;

      // Check if user has updated local profile cache
      const cached = localStorage.getItem(`nexo_cached_profile_${profile.id}`) || localStorage.getItem('nexo_cached_profile');
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (parsed && parsed.id === profile.id) {
            profile = { ...profile, ...parsed };
          }
        } catch (e) {
          // ignore error
        }
      }

      set({
        user: profile,
        token,
        isLoading: false,
        isInitialized: true,
      });

      // 3. Connect & Register with Socket.IO
      registerWithSocket(profile, token);
    } catch (err) {
      console.error('Failed to initialize NEXO auth session:', err);
      // Graceful fallback for mock local experience
      const cached = localStorage.getItem('nexo_cached_profile');
      let fallbackUser: UserProfile = {
        id: 'anon-local-' + Date.now(),
        anonymousNumber: Math.floor(1000 + Math.random() * 9000),
        displayName: `Anonymous #${Math.floor(1000 + Math.random() * 9000)}`,
        avatarUrl: 'M1',
        bio: 'Just here to meet interesting people.',
        interests: ['🎮 Gaming', '🎵 Music'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      if (cached) {
        try {
          fallbackUser = { ...fallbackUser, ...JSON.parse(cached) };
        } catch (e) {
          // ignore
        }
      }
      set({
        user: fallbackUser,
        token: 'local-demo-token',
        isLoading: false,
        isInitialized: true,
      });

      // Ensure socket is connected and registered even in fallback mode
      registerWithSocket(fallbackUser, 'local-demo-token');
    }
  },

  updateProfile: async (data) => {
    // 1. Optimistically update local user state immediately
    const currentUser = get().user;
    if (currentUser) {
      const updatedUser: UserProfile = {
        ...currentUser,
        displayName: data.displayName !== undefined ? data.displayName : currentUser.displayName,
        avatarUrl: data.avatarUrl !== undefined ? data.avatarUrl : currentUser.avatarUrl,
        bio: data.bio !== undefined ? data.bio : currentUser.bio,
        interests: data.interests !== undefined ? data.interests : currentUser.interests,
        updatedAt: new Date().toISOString(),
      };
      set({ user: updatedUser });
      localStorage.setItem(`nexo_cached_profile_${currentUser.id}`, JSON.stringify(updatedUser));
      localStorage.setItem('nexo_cached_profile', JSON.stringify(updatedUser));
    }

    try {
      const res = await api.updateProfile(data);
      if (res?.profile) {
        set({ user: res.profile });
        localStorage.setItem(`nexo_cached_profile_${res.profile.id}`, JSON.stringify(res.profile));
        localStorage.setItem('nexo_cached_profile', JSON.stringify(res.profile));
      }

      const activeProfile = res?.profile || get().user;
      if (socket.connected && activeProfile) {
        const publicProf: PublicProfile = {
          id: activeProfile.id,
          anonymousNumber: activeProfile.anonymousNumber,
          displayName: activeProfile.displayName,
          avatarUrl: activeProfile.avatarUrl,
          bio: activeProfile.bio,
          interests: activeProfile.interests,
        };
        socket.emit('user:init', { token: get().token || '', userProfile: publicProf });
      }
    } catch (err) {
      console.warn('Network updateProfile sync error, local state retained:', err);
    }
  },

  completeOnboarding: () => {
    localStorage.setItem('nexo_onboarded', 'true');
    set({ hasCompletedOnboarding: true });
  },

  setOnlineCount: (count: number) => set({ onlineCount: count }),
}));

// Auto-register on socket connection or reconnection
socket.on('connect', () => {
  const state = useAuthStore.getState();
  if (state.user) {
    registerWithSocket(state.user, state.token);
  }
});

// Always listen for real-time online people count
socket.on('user:onlineCount', ({ count }) => {
  useAuthStore.setState({ onlineCount: count });
});

