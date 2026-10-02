/**
 * NEXO Firebase — Auth + Realtime Database Presence
 *
 * Uses:
 *   - Firebase Anonymous Auth → stable UID per session
 *   - Firebase Realtime Database → presence, onDisconnect, heartbeat
 */
import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  Auth,
} from 'firebase/auth';
import {
  getDatabase,
  Database,
  ref,
  set,
  onValue,
  onDisconnect,
  serverTimestamp,
  DatabaseReference,
  off,
} from 'firebase/database';
import {
  getFirestore,
  Firestore,
} from 'firebase/firestore';

// ─── Config ──────────────────────────────────────────────────────────────────

const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY            || '',
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN        || '',
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID         || '',
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET     || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID|| '',
  appId:             import.meta.env.VITE_FIREBASE_APP_ID             || '',
  databaseURL:       import.meta.env.VITE_FIREBASE_DATABASE_URL       || '',
};

const hasValidConfig = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.includes('...')
);

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let database: Database | null = null;
let firestore: Firestore | null = null;

if (hasValidConfig) {
  try {
    app       = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth      = getAuth(app);
    firestore = getFirestore(app);
    if (firebaseConfig.databaseURL) {
      database = getDatabase(app);
    }
  } catch (err) {
    console.warn('[NEXO Firebase] init warning:', err);
  }
}

// ─── Anonymous Auth ───────────────────────────────────────────────────────────

/**
 * Returns a stable Firebase anonymous UID + ID token with fast failover.
 * Falls back to a local ephemeral ID when Firebase is not configured or slow.
 */
export async function getAnonymousToken(): Promise<{ token: string; uid: string }> {
  const existingLocal = localStorage.getItem('nexo_anon_token');

  if (auth) {
    try {
      // 1. Wait briefly for persisted auth state (up to 1000ms)
      if (typeof (auth as any).authStateReady === 'function') {
        await Promise.race([
          (auth as any).authStateReady(),
          new Promise((resolve) => setTimeout(resolve, 1000)),
        ]);
      }

      // 2. If already signed in, get token immediately
      let user = auth.currentUser;
      if (!user) {
        // Sign in anonymously with 2000ms timeout
        const signInPromise = signInAnonymously(auth).then((cred) => cred.user);
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Firebase auth timeout')), 2000)
        );
        user = await Promise.race([signInPromise, timeoutPromise]);
      }

      if (user) {
        const token = await Promise.race([
          user.getIdToken(),
          new Promise<string>((_, reject) =>
            setTimeout(() => reject(new Error('getIdToken timeout')), 2000)
          ),
        ]);
        if (token) {
          localStorage.setItem('nexo_anon_token', token);
          return { token, uid: user.uid };
        }
      }
    } catch (err) {
      console.warn('[NEXO Firebase] anon sign-in failed or timed out, using local fallback:', err);
    }
  }

  // Local fallback (no Firebase or timed out)
  let localId = existingLocal;
  if (!localId) {
    localId = `local-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()}`;
    localStorage.setItem('nexo_anon_token', localId);
  }
  return { token: localId, uid: localId };
}

// ─── Presence ─────────────────────────────────────────────────────────────────

export type PresenceState = 'online' | 'offline' | 'matching' | 'in_chat';

interface PresenceData {
  state: PresenceState;
  lastChanged: unknown; // serverTimestamp
  lastSeen: unknown;    // serverTimestamp
  chatId: string | null;
  connectionId: string;
}

// Active presence refs so we can clean up
let presenceRef: DatabaseReference | null = null;
let heartbeatInterval: ReturnType<typeof setInterval> | null = null;
let connectedRef: DatabaseReference | null = null;
let connectedCallback: ((isConnected: boolean) => void) | null = null;

const connectionId = `conn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

/**
 * Sets up Firebase Realtime Database presence for the current user.
 * Uses onDisconnect() so the server marks users offline when the tab/PWA closes.
 *
 * @param uid      Firebase anonymous UID
 * @param onConnectedChange  called with true/false as Firebase RTDB connection changes
 */
export async function setupPresence(
  uid: string,
  onConnectedChange?: (isConnected: boolean) => void
): Promise<void> {
  if (!database) return;

  // Tear down any previous presence setup
  teardownPresence();

  connectedCallback = onConnectedChange ?? null;

  presenceRef = ref(database, `presence/${uid}`);

  const offlineData: PresenceData = {
    state: 'offline',
    lastChanged: serverTimestamp(),
    lastSeen: serverTimestamp(),
    chatId: null,
    connectionId,
  };

  const onlineData: PresenceData = {
    state: 'online',
    lastChanged: serverTimestamp(),
    lastSeen: serverTimestamp(),
    chatId: null,
    connectionId,
  };

  // Register onDisconnect BEFORE setting online — guarantees offline is written
  // even if the browser crashes / PWA is killed.
  await onDisconnect(presenceRef).set(offlineData);

  // Now mark online
  await set(presenceRef, onlineData);

  // Heartbeat: update lastSeen every 15s so stale sessions are detectable
  heartbeatInterval = setInterval(async () => {
    if (presenceRef && database) {
      try {
        await set(ref(database, `presence/${uid}/lastSeen`), serverTimestamp());
      } catch {
        // ignore — we'll retry next heartbeat
      }
    }
  }, 15_000);

  // Watch /.info/connected to report Firebase connection quality
  connectedRef = ref(database, '.info/connected');
  onValue(connectedRef, (snap) => {
    const isConnected = snap.val() === true;
    connectedCallback?.(isConnected);
  });
}

/**
 * Update the user's presence state (matching, in_chat, online, …).
 */
export async function updatePresenceState(
  uid: string,
  state: PresenceState,
  chatId: string | null = null
): Promise<void> {
  if (!database || !uid) return;
  try {
    await set(ref(database, `presence/${uid}/state`), state);
    await set(ref(database, `presence/${uid}/chatId`), chatId);
    await set(ref(database, `presence/${uid}/lastChanged`), serverTimestamp());
  } catch {
    // best-effort
  }
}

/**
 * Watch another user's presence.
 * Returns an unsubscribe function.
 */
export function watchPresence(
  uid: string,
  callback: (data: Partial<PresenceData> | null) => void
): () => void {
  if (!database) {
    callback(null);
    return () => {};
  }
  const watchRef = ref(database, `presence/${uid}`);
  onValue(watchRef, (snap) => {
    callback(snap.val() as Partial<PresenceData> | null);
  });
  return () => off(watchRef);
}

/**
 * Mark user offline and clean up subscriptions.
 * Call on logout / before closing.
 */
export async function teardownPresence(): Promise<void> {
  if (heartbeatInterval) {
    clearInterval(heartbeatInterval);
    heartbeatInterval = null;
  }
  if (connectedRef) {
    off(connectedRef);
    connectedRef = null;
  }
  connectedCallback = null;
  presenceRef = null;
}

export { auth, database, firestore };
