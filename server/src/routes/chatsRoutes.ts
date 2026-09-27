import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import { getConversations, getConversationMessages, sendChatMessage } from '../controllers/chatsController';

const router = Router();

// Retrieve persistent conversations (Accepted friends only)
router.get('/chats', requireAuth, getConversations);

// Retrieve persistent message history for a conversation
router.get('/chats/:id/messages', requireAuth, getConversationMessages);

// Send persistent message to friend
router.post('/chats/:id/messages', requireAuth, sendChatMessage);

export default router;
