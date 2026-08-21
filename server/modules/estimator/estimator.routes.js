import { Router } from 'express';
import { generateEstimatePDF, listHistory, deleteHistoryItem } from './estimator.controller.js';
import { optionalAuth, protect } from '../../middleware/auth.js';

const router = Router();

// Guests can generate an estimate PDF too; if logged in, it's saved to their history
router.post('/pdf', optionalAuth, generateEstimatePDF);
router.get('/history', protect, listHistory);
router.delete('/history/:id', protect, deleteHistoryItem);

export default router;
