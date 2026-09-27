import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { actionLimiter } from '../middleware/rateLimit';
import {
  getFriends,
  getFriendRequests,
  sendFriendRequest,
  acceptFriendRequest,
  declineFriendRequest,
  removeFriend,
} from '../controllers/friendsController';

const router = Router();

router.get('/friends', requireAuth, getFriends);
router.delete('/friends/:friendId', requireAuth, removeFriend);
router.get('/friend-requests', requireAuth, getFriendRequests);
router.post('/friend-requests', requireAuth, actionLimiter, sendFriendRequest);
router.post('/friend-requests/:id/accept', requireAuth, acceptFriendRequest);
router.post('/friend-requests/:id/decline', requireAuth, declineFriendRequest);

export default router;
