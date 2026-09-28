import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../database/db';
import { z } from 'zod';

const sendMessageSchema = z.object({
  receiverId: z.string().min(1),
  content: z.string().min(1).max(2000),
  imageUrl: z.string().url().optional(),
});

export async function getConversations(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const convs = await db.getConversations(req.user.id);
  return res.json({ conversations: convs });
}

export async function getConversationMessages(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const messages = await db.getMessages(id, 100);

  // Mark messages as read for this user
  await db.markMessagesAsRead(id, req.user.id);

  return res.json({ messages });
}

export async function sendChatMessage(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const parseResult = sendMessageSchema.safeParse(req.body);
  if (!parseResult.success) {
    return res.status(400).json({ error: 'Validation error', details: parseResult.error.format() });
  }

  const { receiverId, content, imageUrl } = parseResult.data;

  // Confirm they are friends before storing permanent message
  if (!(await db.areFriends(req.user.id, receiverId))) {
    return res.status(403).json({ error: 'You can only exchange persistent messages with accepted friends.' });
  }

  const conv = await db.getOrCreateConversation(req.user.id, receiverId);
  const msg = await db.addPersistentMessage(conv.id, req.user.id, receiverId, content, imageUrl);

  return res.status(201).json({ message: msg });
}

export async function deleteMessage(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id, messageId } = req.params;
  const forEveryone = Boolean(req.body.forEveryone);

  const ok = await db.deletePersistentMessage(id, messageId, req.user.id, forEveryone);
  return res.json({ success: ok });
}

export async function deleteMessagesBatch(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const { messageIds, forEveryone } = req.body;

  if (!Array.isArray(messageIds) || messageIds.length === 0) {
    return res.status(400).json({ error: 'messageIds must be a non-empty array' });
  }

  const ok = await db.deletePersistentMessages(id, messageIds, req.user.id, Boolean(forEveryone));
  return res.json({ success: ok });
}

export async function markConversationRead(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
  const { id } = req.params;
  await db.markMessagesAsRead(id, req.user.id);
  return res.json({ success: true });
}

