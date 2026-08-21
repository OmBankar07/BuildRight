import { Router } from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { uploadProductImages } from '../../middleware/upload.js';
import * as ctrl from './product.controller.js';

const router = Router();

// Public catalog
router.get('/', ctrl.list);

// Supplier's own products (must come before the /:idOrSlug catch-all)
router.get('/mine/list', protect, authorize('supplier'), ctrl.listMine);

router.get('/:idOrSlug', ctrl.getOne);

router.post('/', protect, authorize('supplier'), uploadProductImages, ctrl.create);
router.put('/:id', protect, authorize('supplier', 'admin'), uploadProductImages, ctrl.update);
router.patch('/:id/stock', protect, authorize('supplier', 'admin'), ctrl.updateStock);
router.delete('/:id', protect, authorize('supplier', 'admin'), ctrl.remove);

export default router;
