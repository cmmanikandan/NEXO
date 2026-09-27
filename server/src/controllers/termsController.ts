import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../database/db';

export const CURRENT_TERMS_VERSION = '2026-09-01';
export const CURRENT_GUIDELINES_VERSION = '2026-09-01';
export const CURRENT_PRIVACY_VERSION = '2026-09-01';

export async function getTermsStatus(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const status = await db.getTermsStatus(req.user.id, CURRENT_TERMS_VERSION);
  const userVer = (status as any).termsVersion || status.userVersion || null;
  const isAcc = Boolean(status.isAccepted || (status as any).accepted);

  return res.json({
    accepted: isAcc,
    isAccepted: isAcc,
    termsVersion: userVer,
    userVersion: userVer,
    acceptedAt: status.acceptedAt || null,
    currentVersion: CURRENT_TERMS_VERSION,
    guidelinesVersion: CURRENT_GUIDELINES_VERSION,
    privacyVersion: CURRENT_PRIVACY_VERSION,
    requiresUpdate: Boolean(userVer && userVer !== CURRENT_TERMS_VERSION),
  });
}

export async function acceptTerms(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const ok = await db.acceptTerms(req.user.id, CURRENT_TERMS_VERSION);

  return res.json({
    success: ok,
    termsVersion: CURRENT_TERMS_VERSION,
    acceptedAt: new Date().toISOString(),
  });
}
