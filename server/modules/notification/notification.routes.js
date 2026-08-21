import { Router } from 'express';
import { protect } from '../../middleware/auth.js';
import * as ctrl from './notification.controller.js';

const router = Router();
router.use(protect);

router.get('/', ctrl.listMine);
router.patch('/read-all', ctrl.markAllRead);
router.patch('/:id/read', ctrl.markRead);
router.delete('/:id', ctrl.remove);

export default router;
