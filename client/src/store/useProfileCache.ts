/**
 * useProfileCache — Centralized Profile Cache
 *
 * Single source of truth for all PublicProfile data keyed by userId.
 * Components use `useProfile(userId)` to get the latest cached profile.
 * When a profile:updated socket event is received, this store is updated
 * and all subscribed components re-render automatically.
 *
 * NEVER store display names in friendship records, conversation records,
 * or any local variable permanently — always resolve from this cache.
 */

import { create } from 'zustand';
import { PublicProfile } from '@shared/types';
import { api } from '../lib/api';

interface ProfileCacheState {
  /** Keyed by userId → latest known PublicProfile */
  profiles: Record<string, PublicProfile>;

  /** Update or insert a profile into the cache */
  upsertProfile: (profile: PublicProfile) => void;

  /** Update many profiles at once (e.g. on friends list load) */
  upsertProfiles: (profiles: PublicProfile[]) => void;

  /** Get a cached profile by userId (returns undefined if not cached) */
  getProfile: (userId: string) => PublicProfile | undefined;

  /** Fetch from API and cache (used for on-demand lookup) */
  fetchProfile: (userId: string) => Promise<PublicProfile | null>;
}

export const useProfileCache = create<ProfileCacheState>((set, get) => ({
  profiles: {},

  upsertProfile: (profile: PublicProfile) => {
    if (!profile?.id) return;
    set((state) => ({
      profiles: {
        ...state.profiles,
        [profile.id]: profile,
      },
    }));
  },

  upsertProfiles: (profiles: PublicProfile[]) => {
    if (!profiles?.length) return;
    set((state) => {
      const updated = { ...state.profiles };
      for (const p of profiles) {
        if (p?.id) updated[p.id] = p;
      }
      return { profiles: updated };
    });
  },

  getProfile: (userId: string) => {
    return get().profiles[userId];
  },

  fetchProfile: async (userId: string) => {
    if (!userId) return null;
    // Return cached immediately if fresh enough
    const cached = get().profiles[userId];
    if (cached) return cached;

    try {
      const res = await api.getPublicProfile(userId);
      const profile = res?.profile as unknown as PublicProfile;
      if (profile?.id) {
        get().upsertProfile(profile);
        return profile;
      }
    } catch (e) {
      console.warn('[ProfileCache] fetchProfile error:', e);
    }
    return null;
  },
}));

/**
 * Convenience hook: returns the best known profile for a userId.
 * Falls back to a provided snapshot (e.g. from a friendship record)
 * while the cache loads.
 */
export function useProfile(
  userId: string,
  fallback?: PublicProfile
): PublicProfile | undefined {
  const profile = useProfileCache((state) => state.profiles[userId]);
  return profile ?? fallback;
}
