import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getMyProfile, updateMyProfile, getPublicProfile } from '../controllers/profileController';

const router = Router();

router.get('/profile', requireAuth, getMyProfile);
router.patch('/profile', requireAuth, updateMyProfile);
router.get('/profile/:id', requireAuth, getPublicProfile);

export default router;
