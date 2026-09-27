import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../database/db';
import { z } from 'zod';

const sendRequestSchema = z.object({
  targetUserId: z.string().min(1),
});

export async function getFriends(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const friendships = await db.getFriendships(req.user.id);
  return res.json({ friends: friendships });
}

export async function getFriendRequests(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const requests = await db.getFriendRequests(req.user.id);
  return res.json({ requests });
}

export async function sendFriendRequest(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const parseResult = sendRequestSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: 'Invalid input' });
  }

  const { targetUserId } = parseResult.data;

  if (targetUserId === req.user.id) {
    return res.status(400).json({ error: 'You cannot send a friend request to yourself' });
  }

  if (await db.isBlocked(req.user.id, targetUserId)) {
    return res.status(403).json({ error: 'Cannot send friend request to this user' });
  }

  if (await db.areFriends(req.user.id, targetUserId)) {
    return res.status(400).json({ error: 'Already friends' });
  }

  const request = await db.sendFriendRequest(req.user.id, targetUserId);
  return res.status(201).json({ request });
}

export async function acceptFriendRequest(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const result = await db.respondFriendRequest(id, true);

  if (!result) {
    return res.status(404).json({ error: 'Friend request not found' });
  }

  return res.json({ success: true, request: result });
}

export async function declineFriendRequest(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const result = await db.respondFriendRequest(id, false);

  if (!result) {
    return res.status(404).json({ error: 'Friend request not found' });
  }

  return res.json({ success: true, request: result });
}

export async function removeFriend(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { friendId } = req.params;
  await db.removeFriend(req.user.id, friendId);
  return res.json({ success: true });
}
