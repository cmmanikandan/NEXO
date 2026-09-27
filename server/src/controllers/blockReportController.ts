import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../database/db';
import { matchmaker } from '../matchmaking/redisMatchmaker';
import { z } from 'zod';

const blockSchema = z.object({
  targetUserId: z.string().min(1),
  currentRoomId: z.string().optional(),
});

const reportSchema = z.object({
  targetUserId: z.string().min(1),
  reason: z.enum([
    'inappropriate_content',
    'harassment',
    'spam',
    'scam',
    'fake_profile',
    'other',
  ]),
  description: z.string().max(500).optional(),
});

export async function getBlockedUsers(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const list = await db.getBlockedUsers(req.user.id);
  return res.json({ blockedUsers: list });
}

export async function blockUser(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const parseResult = blockSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const { targetUserId } = parseResult.data;

  if (targetUserId === req.user.id) {
    return res.status(400).json({ error: 'Cannot block yourself' });
  }

  const blockRecord = await db.blockUser(req.user.id, targetUserId);

  // If in active room with blocked user, destroy the room
  matchmaker.leaveRoom(req.user.id);

  return res.status(201).json({ success: true, block: blockRecord });
}

export async function unblockUser(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params; // targetUserId
  const success = await db.unblockUser(req.user.id, id);

  return res.json({ success });
}

export async function reportUser(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const parseResult = reportSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid input', details: parseResult.error.format() });
  }

  const { targetUserId, reason, description } = parseResult.data;

  const report = await db.createReport(req.user.id, targetUserId, reason, description);
  return res.status(201).json({ success: true, report });
}
