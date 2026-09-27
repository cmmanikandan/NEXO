import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getTermsStatus, acceptTerms } from '../controllers/termsController';

const router = Router();

// Retrieve versioned terms approval status
router.get('/terms/status', requireAuth, getTermsStatus);

// Explicitly record agreement to current terms and safety rules
router.post('/terms/accept', requireAuth, acceptTerms);

export default router;
