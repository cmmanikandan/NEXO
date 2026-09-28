import { Router } from 'express';
import { requireAuth } from '../middleware/auth';
import {
  getConversations,
  getConversationMessages,
  sendChatMessage,
  deleteMessage,
  deleteMessagesBatch,
  markConversationRead,
} from '../controllers/chatsController';

const router = Router();

// Retrieve persistent conversations (Accepted friends only)
router.get('/chats', requireAuth, getConversations);

// Retrieve persistent message history for a conversation
router.get('/chats/:id/messages', requireAuth, getConversationMessages);

// Send persistent message to friend
router.post('/chats/:id/messages', requireAuth, sendChatMessage);

// Mark conversation messages as read
router.post('/chats/:id/read', requireAuth, markConversationRead);

// Delete single message (for me or for everyone)
router.delete('/chats/:id/messages/:messageId', requireAuth, deleteMessage);

// Delete batch of messages (for me or for everyone)
router.post('/chats/:id/messages/delete-batch', requireAuth, deleteMessagesBatch);

export default router;
