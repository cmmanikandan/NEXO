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

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: null,
  isLoading: true,
  isInitialized: false,
  hasCompletedOnboarding: localStorage.getItem('nexo_onboarded') === 'true',
  onlineCount: 2438,

  initAuth: async () => {
    try {
      set({ isLoading: true });

      // 1. Get anonymous token (Firebase Anonymous Auth)
      const { token } = await getAnonymousToken();
      api.setToken(token);

      // 2. Fetch or create profile on backend
      const res = await api.getProfile();
      const profile = res.profile;

      set({
        user: profile,
        token,
        isLoading: false,
        isInitialized: true,
      });

      // 3. Connect Socket.IO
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

      socket.emit('user:init', { token, userProfile: publicProf });

      // Listen for global online count
      socket.off('user:onlineCount');
      socket.on('user:onlineCount', ({ count }) => {
        set({ onlineCount: count });
      });

    } catch (err) {
      console.error('Failed to initialize NEXO auth session:', err);
      // Graceful fallback for mock local experience
      const fallbackUser: UserProfile = {
        id: 'anon-local-' + Date.now(),
        anonymousNumber: Math.floor(1000 + Math.random() * 9000),
        displayName: `Anonymous #${Math.floor(1000 + Math.random() * 9000)}`,
        avatarUrl: 'avatar-1',
        bio: 'Just here to meet interesting people.',
        interests: ['Gaming', 'Music'],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      set({
        user: fallbackUser,
        token: 'local-demo-token',
        isLoading: false,
        isInitialized: true,
      });
    }
  },

  updateProfile: async (data) => {
    try {
      const res = await api.updateProfile(data);
      set({ user: res.profile });

      if (socket.connected && res.profile) {
        const publicProf: PublicProfile = {
          id: res.profile.id,
          anonymousNumber: res.profile.anonymousNumber,
          displayName: res.profile.displayName,
          avatarUrl: res.profile.avatarUrl,
          bio: res.profile.bio,
          interests: res.profile.interests,
        };
        socket.emit('user:init', { token: get().token || '', userProfile: publicProf });
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      throw err;
    }
  },

  completeOnboarding: () => {
    localStorage.setItem('nexo_onboarded', 'true');
    set({ hasCompletedOnboarding: true });
  },

  setOnlineCount: (count: number) => set({ onlineCount: count }),
}));
