/**
 * usePresence — NEXO Connection Quality & Presence Hook
 *
 * Tracks:
 *   - Firebase RTDB connection state (/.info/connected)
 *   - navigator.onLine (browser-level network signal)
 *   - Heartbeat staleness
 *
 * Exposes:
 *   - connectionQuality: 'online' | 'poor' | 'offline'
 *   - isFirebaseConnected: boolean
 *   - setupUserPresence(uid): initialise presence + heartbeat
 *   - watchPartnerPresence(uid, cb): subscribe to partner's state
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  setupPresence,
  teardownPresence,
  updatePresenceState,
  watchPresence,
  PresenceState,
} from '../lib/firebase';

export type ConnectionQuality = 'online' | 'poor' | 'offline';

interface UsePresenceReturn {
  connectionQuality: ConnectionQuality;
  isFirebaseConnected: boolean;
  setupUserPresence: (uid: string) => Promise<void>;
  updateState: (uid: string, state: PresenceState, chatId?: string | null) => Promise<void>;
  watchPartnerPresence: (
    partnerUid: string,
    onOffline: () => void
  ) => () => void;
}

export function usePresence(): UsePresenceReturn {
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(true);
  const [isBrowserOnline, setIsBrowserOnline] = useState(navigator.onLine);
  const [isHeartbeatStale, setIsHeartbeatStale] = useState(false);
  const firebaseConnectedSince = useRef<number | null>(null);
  const stalenessTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ── Browser online/offline events ──────────────────────────────────────────
  useEffect(() => {
    const onOnline  = () => setIsBrowserOnline(true);
    const onOffline = () => setIsBrowserOnline(false);
    window.addEventListener('online',  onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online',  onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // ── Derive connection quality ───────────────────────────────────────────────
  const connectionQuality: ConnectionQuality = (() => {
    if (!isBrowserOnline) return 'offline';
    if (!isFirebaseConnected || isHeartbeatStale) return 'poor';
    return 'online';
  })();

  // ── Setup presence for self ─────────────────────────────────────────────────
  const setupUserPresence = useCallback(async (uid: string) => {
    await setupPresence(uid, (connected) => {
      setIsFirebaseConnected(connected);

      if (connected) {
        // Give a 3 second grace before declaring "online" to avoid flicker
        firebaseConnectedSince.current = Date.now();
        if (stalenessTimer.current) clearTimeout(stalenessTimer.current);
        setIsHeartbeatStale(false);
      } else {
        // Start a 30-second staleness timer
        if (stalenessTimer.current) clearTimeout(stalenessTimer.current);
        stalenessTimer.current = setTimeout(() => {
          setIsHeartbeatStale(true);
        }, 30_000);
      }
    });
  }, []);

  // ── Update own presence state ───────────────────────────────────────────────
  const updateState = useCallback(
    async (uid: string, state: PresenceState, chatId: string | null = null) => {
      await updatePresenceState(uid, state, chatId);
    },
    []
  );

  // ── Watch a partner's presence ──────────────────────────────────────────────
  const watchPartnerPresence = useCallback(
    (partnerUid: string, onOffline: () => void): (() => void) => {
      let offlineTimer: ReturnType<typeof setTimeout> | null = null;

      const unsubscribe = watchPresence(partnerUid, (data) => {
        if (!data) return;

        const isOffline = data.state === 'offline';
        const isStale = (() => {
          if (!data.lastSeen) return false;
          // lastSeen is a Firebase serverTimestamp number once received
          const lastSeenMs = typeof data.lastSeen === 'number' ? data.lastSeen : 0;
          return lastSeenMs > 0 && Date.now() - lastSeenMs > 45_000; // 45s stale threshold
        })();

        if (isOffline || isStale) {
          // Grace period: wait 2 seconds before declaring offline to handle
          // brief network blips on the partner's side.
          if (!offlineTimer) {
            offlineTimer = setTimeout(() => {
              onOffline();
            }, 2_000);
          }
        } else {
          // Partner is back — cancel any pending offline timer
          if (offlineTimer) {
            clearTimeout(offlineTimer);
            offlineTimer = null;
          }
        }
      });

      return () => {
        unsubscribe();
        if (offlineTimer) clearTimeout(offlineTimer);
      };
    },
    []
  );

  // ── Cleanup ─────────────────────────────────────────────────────────────────
  useEffect(() => {
    return () => {
      teardownPresence();
      if (stalenessTimer.current) clearTimeout(stalenessTimer.current);
    };
  }, []);

  return {
    connectionQuality,
    isFirebaseConnected,
    setupUserPresence,
    updateState,
    watchPartnerPresence,
  };
}
