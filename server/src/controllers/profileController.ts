import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../database/db';
import { z } from 'zod';

const updateProfileSchema = z.object({
  displayName: z.string().min(1).max(50).optional(),
  avatarUrl: z.string().min(1).max(100).optional(),
  bio: z.string().max(300).optional(),
  interests: z.array(z.string().max(60)).max(20).optional(),
});

export async function getMyProfile(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'User not authenticated' });
  }

  return res.json({
    profile: {
      id: req.user.id,
      anonymousNumber: req.user.anonymousNumber,
      displayName: req.user.displayName,
      avatarUrl: req.user.avatarUrl,
      bio: req.user.bio,
      interests: req.user.interests,
      createdAt: req.user.createdAt,
      updatedAt: req.user.updatedAt,
    }
  });
}

export async function updateMyProfile(req: AuthRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: 'User not authenticated' });
  }

  // Security check (Requirement 4): Never trust client-provided user IDs.
  // The backend strictly obtains user identity from the authenticated session.
  if (req.body.user_id && req.body.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden: Cannot update profile for another user' });
  }
  if (req.body.id && req.body.id !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden: Cannot update profile for another user' });
  }

  const parseResult = updateProfileSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: 'Validation error', details: parseResult.error.format() });
  }

  // Authenticated user ID is the ONLY identifier updated
  const updated = await db.updateProfile(req.user.id, parseResult.data);
  if (!updated) {
    return res.status(404).json({ error: 'Profile not found' });
  }

  return res.json({ profile: updated });
}

export async function getPublicProfile(req: AuthRequest, res: Response) {
  const { id } = req.params;
  const profile = await db.getPublicProfile(id);

  if (!profile) {
    return res.status(404).json({ error: 'User not found' });
  }

  return res.json({ profile });
}
