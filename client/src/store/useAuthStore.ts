import { create } from 'zustand';
import { UserProfile, PublicProfile, TermsAcceptanceInfo } from '@shared/types';
import { getAnonymousToken } from '../lib/firebase';
import { api } from '../lib/api';
import { socket } from '../lib/socket';
import { useProfileCache } from './useProfileCache';

export const CURRENT_TERMS_VERSION = '2026-09-01';

interface AuthState {
  user: UserProfile | null;
  token: string | null;
  isLoading: boolean;
  isInitialized: boolean;
  hasCompletedOnboarding: boolean;
  onlineCount: number;
  termsStatus: TermsAcceptanceInfo | null;

  initAuth: () => Promise<void>;
  updateProfile: (data: Partial<Pick<UserProfile, 'displayName' | 'avatarUrl' | 'bio' | 'interests'>>) => Promise<void>;
  completeOnboarding: () => void;
  setOnlineCount: (count: number) => void;
  acceptTerms: (termsVersion?: string) => Promise<boolean>;
  checkTermsStatus: () => Promise<TermsAcceptanceInfo | null>;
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

function getInitialCachedUser(): { user: UserProfile | null; token: string | null } {
  try {
    const cachedToken = localStorage.getItem('nexo_anon_token');
    const cachedUserJson =
      localStorage.getItem('nexo_cached_user') ||
      (cachedToken ? localStorage.getItem(`nexo_cached_profile_${cachedToken}`) : null);

    if (cachedUserJson) {
      const user = JSON.parse(cachedUserJson);
      return { user, token: cachedToken || user.id };
    }
  } catch (e) {
    // ignore
  }
  return { user: null, token: null };
}

const initialCached = getInitialCachedUser();
if (initialCached.token) {
  api.setToken(initialCached.token);
}
if (initialCached.user) {
  useProfileCache.getState().upsertProfile(initialCached.user);
}

let inFlightAuthPromise: Promise<void> | null = null;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: initialCached.user,
  token: initialCached.token,
  isLoading: !initialCached.user,
  isInitialized: Boolean(initialCached.user),
  hasCompletedOnboarding: localStorage.getItem('nexo_onboarded') === 'true',
  onlineCount: 1,
  termsStatus: null,

  initAuth: async () => {
    if (inFlightAuthPromise) {
      return inFlightAuthPromise;
    }

    inFlightAuthPromise = (async () => {
      const currentUser = get().user;
      const hadInitialProfile = Boolean(currentUser);

      // Fast-path: If user is already cached locally, activate immediately without waiting for server response
      if (hadInitialProfile && currentUser) {
        let activeToken = get().token || localStorage.getItem('nexo_anon_token');
        if (!activeToken) {
          try {
            const anon = await getAnonymousToken();
            activeToken = anon.token;
          } catch {
            activeToken = currentUser.id;
          }
        }
        api.setToken(activeToken);
        set({ isInitialized: true, isLoading: false, token: activeToken });
        registerWithSocket(currentUser, activeToken);

        // Background non-blocking sync with server once Render is awake
        api.getProfile(4000).then((res) => {
          if (res?.profile) {
            const profile = res.profile;
            localStorage.setItem('nexo_cached_user', JSON.stringify(profile));
            localStorage.setItem(`nexo_cached_profile_${profile.id}`, JSON.stringify(profile));
            useProfileCache.getState().upsertProfile(profile);
            set({ user: profile });
          }
        }).catch(() => {
          // Silently ignore background sync delay/offline
        });

        return;
      }

      try {
        set({ isLoading: true });

        // 1. Get anonymous token (Firebase Anonymous Auth with fast timeout)
        const { token } = await getAnonymousToken();
        api.setToken(token);

        // 2. Fetch server profile with 1500ms fast timeout to avoid blocking on Render cold-start
        const res = await api.getProfile(1500);
        const profile = res.profile;

        // Always cache latest profile and token for instantaneous reload
        localStorage.setItem('nexo_cached_user', JSON.stringify(profile));
        localStorage.setItem(`nexo_cached_profile_${profile.id}`, JSON.stringify(profile));
        localStorage.setItem(`nexo_cached_profile_${token}`, JSON.stringify(profile));
        localStorage.setItem('nexo_anon_token', token);

        localStorage.setItem(`nexo_terms_accepted_${profile.id}`, CURRENT_TERMS_VERSION);
        localStorage.setItem('nexo_terms_accepted', CURRENT_TERMS_VERSION);
        api.acceptTerms(CURRENT_TERMS_VERSION).catch(() => {});

        const activeTermsStatus: TermsAcceptanceInfo = {
          accepted: true,
          isAccepted: true,
          termsVersion: CURRENT_TERMS_VERSION,
          acceptedAt: profile.termsAcceptedAt || new Date().toISOString(),
          currentVersion: CURRENT_TERMS_VERSION,
          requiresUpdate: false,
        };

        profile.termsAccepted = true;
        profile.termsVersion = CURRENT_TERMS_VERSION;
        profile.termsAcceptedAt = activeTermsStatus.acceptedAt;

        set({
          user: profile,
          token,
          termsStatus: activeTermsStatus,
          isLoading: false,
          isInitialized: true,
        });

        // Seed the global profile cache with own profile
        useProfileCache.getState().upsertProfile({
          id: profile.id,
          anonymousNumber: profile.anonymousNumber,
          displayName: profile.displayName,
          avatarUrl: profile.avatarUrl,
          bio: profile.bio,
          interests: profile.interests,
        });

        // 4. Connect & Register with Socket.IO
        registerWithSocket(profile, token);
      } catch (err) {
        console.warn('Network auth initialization delayed/offline, activating instant cached/local session:', err);

        // Graceful fallback for instant launch
        const existingUser = get().user;
        let localToken = get().token || localStorage.getItem('nexo_anon_token');
        if (!localToken) {
          localToken = `local-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()}`;
          localStorage.setItem('nexo_anon_token', localToken);
        }
        api.setToken(localToken);

        let fallbackUser: UserProfile = existingUser || {
          id: localToken,
          anonymousNumber: Math.floor(1000 + Math.random() * 9000),
          displayName: `Anonymous #${Math.floor(1000 + Math.random() * 9000)}`,
          avatarUrl: 'M1',
          bio: 'Just here to meet interesting people.',
          interests: ['🎮 Gaming', '🎵 Music'],
          termsAccepted: true,
          termsVersion: CURRENT_TERMS_VERSION,
          termsAcceptedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        if (!existingUser) {
          const cached = localStorage.getItem('nexo_cached_user') || localStorage.getItem(`nexo_cached_profile_${localToken}`);
          if (cached) {
            try {
              fallbackUser = { ...fallbackUser, ...JSON.parse(cached) };
            } catch (e) {
              // ignore
            }
          }
        }

        localStorage.setItem('nexo_cached_user', JSON.stringify(fallbackUser));
        localStorage.setItem(`nexo_cached_profile_${fallbackUser.id}`, JSON.stringify(fallbackUser));
        localStorage.setItem(`nexo_terms_accepted_${fallbackUser.id}`, CURRENT_TERMS_VERSION);
        localStorage.setItem('nexo_terms_accepted', CURRENT_TERMS_VERSION);

        fallbackUser.termsAccepted = true;
        fallbackUser.termsVersion = CURRENT_TERMS_VERSION;

        set({
          user: fallbackUser,
          token: localToken,
          termsStatus: {
            accepted: true,
            isAccepted: true,
            termsVersion: CURRENT_TERMS_VERSION,
            acceptedAt: fallbackUser.termsAcceptedAt || new Date().toISOString(),
            currentVersion: CURRENT_TERMS_VERSION,
            requiresUpdate: false,
          },
          isLoading: false,
          isInitialized: true,
        });

        // Seed profile cache with fallback profile
        useProfileCache.getState().upsertProfile({
          id: fallbackUser.id,
          anonymousNumber: fallbackUser.anonymousNumber,
          displayName: fallbackUser.displayName,
          avatarUrl: fallbackUser.avatarUrl,
          bio: fallbackUser.bio,
          interests: fallbackUser.interests,
        });

        // Ensure socket is connected and registered even in fallback mode
        registerWithSocket(fallbackUser, localToken);
      }
    })().finally(() => {
      inFlightAuthPromise = null;
    });

    return inFlightAuthPromise;
  },

  acceptTerms: async (version = CURRENT_TERMS_VERSION) => {
    const currentUser = get().user;
    if (currentUser?.id) {
      localStorage.setItem(`nexo_terms_accepted_${currentUser.id}`, version);
    }
    localStorage.setItem('nexo_terms_accepted', version);

    const now = new Date().toISOString();
    if (currentUser) {
      const updatedUser: UserProfile = {
        ...currentUser,
        termsAccepted: true,
        termsVersion: version,
        termsAcceptedAt: now,
      };
      const updatedStatus: TermsAcceptanceInfo = {
        accepted: true,
        isAccepted: true,
        termsVersion: version,
        acceptedAt: now,
        currentVersion: CURRENT_TERMS_VERSION,
        requiresUpdate: false,
      };
      set({
        user: updatedUser,
        termsStatus: updatedStatus,
      });
      localStorage.setItem(`nexo_cached_profile_${currentUser.id}`, JSON.stringify(updatedUser));
    }

    try {
      await api.acceptTerms(version);
    } catch (err) {
      console.warn('Backend acceptTerms warning (local acceptance preserved):', err);
    }
    return true;
  },

  checkTermsStatus: async () => {
    try {
      const status = await api.getTermsStatus();
      set({ termsStatus: status });
      return status;
    } catch (err) {
      console.warn('Failed to query terms status:', err);
      return get().termsStatus;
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
    }

    try {
      // 2. Persist to server (server is source of truth)
      const res = await api.updateProfile(data);
      if (res?.profile) {
        set({ user: res.profile });
      }

      const activeProfile = res?.profile || get().user;
      if (activeProfile) {
        const publicProf: PublicProfile = {
          id: activeProfile.id,
          anonymousNumber: activeProfile.anonymousNumber,
          displayName: activeProfile.displayName,
          avatarUrl: activeProfile.avatarUrl,
          bio: activeProfile.bio,
          interests: activeProfile.interests,
        };

        // 3. Update centralized profile cache and storage
        useProfileCache.getState().upsertProfile(publicProf);
        localStorage.setItem('nexo_cached_user', JSON.stringify(activeProfile));
        localStorage.setItem(`nexo_cached_profile_${activeProfile.id}`, JSON.stringify(activeProfile));

        // 4. Re-register with socket so server has the latest profile
        if (socket.connected) {
          socket.emit('user:init', { token: get().token || '', userProfile: publicProf });
          // 5. Broadcast profile change to all friends & random chat partner via server
          socket.emit('profile:update', { profile: publicProf });
        }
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
  // Silently re-sync with server once connection is established (ensures fresh data after Render cold start)
  api.getProfile(5000).then((res) => {
    if (res?.profile) {
      useAuthStore.setState({ user: res.profile });
      localStorage.setItem('nexo_cached_user', JSON.stringify(res.profile));
      localStorage.setItem(`nexo_cached_profile_${res.profile.id}`, JSON.stringify(res.profile));
      useProfileCache.getState().upsertProfile(res.profile);
    }
  }).catch(() => {});
});

// Always listen for real-time online people count
socket.on('user:onlineCount', ({ count }) => {
  useAuthStore.setState({ onlineCount: count });
});

