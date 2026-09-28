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
      console.log('✅ Firebase Admin SDK initialized');
    } catch (err) {
      console.warn('⚠️ Firebase Admin init warning:', err);
    }
  }
}

initFirebaseAdmin();

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const token = authHeader.split('Bearer ')[1].trim();
    let firebaseUid: string;

    if (firebaseInitialized) {
      try {
        const decodedToken = await admin.auth().verifyIdToken(token);
        firebaseUid = decodedToken.uid;
      } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired Firebase authentication token' });
      }
    } else {
      // In development or when ID token is passed directly
      firebaseUid = token.startsWith('demo-') ? token : `fb-${token.slice(0, 20)}`;
    }

    req.firebaseUid = firebaseUid;

    // Retrieve or create NEXO user profile in Supabase (with fallback)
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
