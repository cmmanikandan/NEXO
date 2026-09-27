import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { db } from '../database/db';

export async function getNotifications(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const notifications = await db.getNotifications(req.user.id);
  return res.json({ notifications });
}

export async function markNotificationRead(req: AuthRequest, res: Response) {
  if (!req.user) return res.status(401).json({ error: 'Unauthorized' });

  const { id } = req.params;
  const success = await db.markNotificationAsRead(req.user.id, id);

  return res.json({ success });
}
