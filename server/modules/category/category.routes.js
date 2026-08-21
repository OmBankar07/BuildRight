import { Router } from 'express';
import { protect, authorize, optionalAuth } from '../../middleware/auth.js';
import * as ctrl from './category.controller.js';

const router = Router();

router.get('/', optionalAuth, ctrl.list);
router.get('/:slug', ctrl.getOne);
router.post('/', protect, authorize('admin'), ctrl.create);
router.put('/:id', protect, authorize('admin'), ctrl.update);
router.delete('/:id', protect, authorize('admin'), ctrl.remove);

export default router;
