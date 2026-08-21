import { Router } from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import * as ctrl from './message.controller.js';

const router = Router();

// Customer -> Supplier chat, started from a product card
router.post('/start', protect, authorize('customer'), ctrl.startConversation);
router.get('/conversations', protect, authorize('customer', 'supplier'), ctrl.listConversations);
router.get('/conversations/:id', protect, authorize('customer', 'supplier'), ctrl.getMessages);
router.post('/conversations/:id', protect, authorize('customer', 'supplier'), ctrl.sendMessage);
router.get('/unread-count', protect, authorize('customer', 'supplier'), ctrl.unreadCount);

export default router;
