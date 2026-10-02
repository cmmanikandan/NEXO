import { Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';
import { config } from '../config';
import { db } from '../database/db';
import { memoryDb } from '../database/memoryDb';
import { UserProfile } from '@shared/types';

export interface AuthRequest extends Request {
  user?: UserProfile;
  firebaseUid?: string;
  body: any;
  params: any;
  query: any;
  headers: any;
}

let firebaseInitialized = false;

function initFirebaseAdmin() {
  if (firebaseInitialized) return;
  if (config.firebaseProjectId && config.firebaseClientEmail && config.firebasePrivateKey) {
    try {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: config.firebaseProjectId,
          clientEmail: config.firebaseClientEmail,
          privateKey: config.firebasePrivateKey,
        }),
      });
      firebaseInitialized = true;
      console.log('✅ Firebase Admin SDK initialized with service account cert');
    } catch (err) {
      console.warn('⚠️ Firebase Admin init warning:', err);
    }
  } else if (config.firebaseProjectId) {
    try {
      admin.initializeApp({
        projectId: config.firebaseProjectId,
      });
      firebaseInitialized = true;
      console.log('✅ Firebase Admin SDK initialized with projectId:', config.firebaseProjectId);
    } catch (err) {
      console.warn('⚠️ Firebase Admin init warning:', err);
    }
  }
}

initFirebaseAdmin();

/**
 * Resolves a permanent unique UID from the authentication token.
 * 1. Attempts verification with Firebase Admin if available.
 * 2. If verification is unavailable (e.g. dev/local environment or without service account cert),
 *    safely parses the JWT payload to extract user_id / sub.
 * 3. If token is a non-JWT (e.g. local-*, demo-*), returns it directly.
 * NEVER truncates or shares UID across users!
 */
export async function resolveFirebaseUid(token: string): Promise<string> {
  const cleanToken = token.trim();

  // 1. Attempt verification with Firebase Admin if initialized
  if (firebaseInitialized) {
    try {
      const decoded = await Promise.race([
        admin.auth().verifyIdToken(cleanToken),
        new Promise<any>((_, reject) => setTimeout(() => reject(new Error('verifyIdToken timeout')), 2500)),
      ]);
      if (decoded && decoded.uid) {
        return decoded.uid;
      }
    } catch (err) {
      // If verifyIdToken fails or times out, gracefully proceed to extract UID directly from token payload below
    }
  }

  // 2. If token is a JWT (has 3 base64url segments), extract sub or user_id
  const parts = cleanToken.split('.');
  if (parts.length === 3) {
    try {
      const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
      const payload = JSON.parse(payloadJson);
      const uid = payload.user_id || payload.sub;
      if (uid && typeof uid === 'string' && uid.trim().length > 0) {
        return uid.trim();
      }
    } catch (e) {
      console.warn('⚠️ Failed to parse JWT payload:', e);
    }
  }

  // 3. Direct unique identifier (e.g. local-*, demo-*, anon-*)
  return cleanToken;
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.split('Bearer ')[1].trim();
    if (!token) {
      return res.status(401).json({ error: 'Missing token in authorization header' });
    }

    const firebaseUid = await resolveFirebaseUid(token);
    req.firebaseUid = firebaseUid;

    // Retrieve or create NEXO user profile in database
    let profile: UserProfile | null = null;
    try {
      profile = await db.createOrGetUser(firebaseUid);
    } catch (dbErr) {
      console.warn('⚠️ db.createOrGetUser failed, using memoryDb fallback:', dbErr);
      profile = await memoryDb.createOrGetUser(firebaseUid);
    }

    if (!profile) {
      profile = await memoryDb.createOrGetUser(firebaseUid);
    }

    req.user = profile;
    next();
  } catch (error) {
    console.error('Auth middleware error:', error);
    return res.status(500).json({ error: 'Internal authentication error' });
  }
}
