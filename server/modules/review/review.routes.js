import { Router } from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import * as ctrl from './review.controller.js';

const router = Router();

router.get('/product/:productId', ctrl.listByProduct);
router.get('/supplier/:supplierId', ctrl.listBySupplier);
router.post('/', protect, authorize('customer'), ctrl.create);
router.delete('/:id', protect, ctrl.remove);

export default router;
