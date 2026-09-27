import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getNotifications, markNotificationRead } from '../controllers/notificationsController';

const router = Router();

router.get('/notifications', requireAuth, getNotifications);
router.patch('/notifications/:id/read', requireAuth, markNotificationRead);

export default router;
