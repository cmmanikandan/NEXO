import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { actionLimiter } from '../middleware/rateLimit';
import { getBlockedUsers, blockUser, unblockUser, reportUser } from '../controllers/blockReportController';

const router = Router();

router.get('/block', requireAuth, getBlockedUsers);
router.post('/block', requireAuth, actionLimiter, blockUser);
router.delete('/block/:id', requireAuth, unblockUser);

router.post('/report', requireAuth, actionLimiter, reportUser);

export default router;
