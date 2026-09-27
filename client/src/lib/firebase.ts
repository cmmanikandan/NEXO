import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, onAuthStateChanged, User, Auth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

let app: FirebaseApp | null = null;
let auth: Auth | null = null;

const hasValidConfig = Boolean(
  firebaseConfig.apiKey &&
  firebaseConfig.projectId &&
  !firebaseConfig.apiKey.includes('...')
);

if (hasValidConfig) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
    auth = getAuth(app);
  } catch (err) {
    console.warn('Firebase initialization warning:', err);
  }
}

/**
 * Ensures an anonymous session exists.
 * Returns { token: string, firebaseUid: string }
 */
export async function getAnonymousToken(): Promise<{ token: string; uid: string }> {
  // If real Firebase Auth is configured
  if (auth) {
    try {
      const currentUser = auth.currentUser;
      if (currentUser) {
        const token = await currentUser.getIdToken();
        return { token, uid: currentUser.uid };
      }

      // Sign in anonymously
      const cred = await signInAnonymously(auth);
      const token = await cred.user.getIdToken();
      return { token, uid: cred.user.uid };
    } catch (err) {
      console.warn('Firebase anonymous sign in failed, falling back to instant local anonymous session:', err);
    }
  }

  // Graceful Fallback: Local Anonymous Session (allows immediate local testing)
  let localAnonId = localStorage.getItem('nexo_anon_token');
  if (!localAnonId) {
    localAnonId = `demo-anon-${Math.floor(1000 + Math.random() * 9000)}-${Date.now()}`;
    localStorage.setItem('nexo_anon_token', localAnonId);
  }

  return {
    token: localAnonId,
    uid: localAnonId,
  };
}

export { auth };
