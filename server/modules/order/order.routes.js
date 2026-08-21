import { Router } from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import * as ctrl from './order.controller.js';

const router = Router();
router.use(protect);

router.post('/', authorize('customer'), ctrl.create);
router.get('/mine', authorize('customer'), ctrl.listMine);
router.get('/supplier/mine', authorize('supplier'), ctrl.listForSupplier);
router.get('/admin/all', authorize('admin'), ctrl.listAll);
router.get('/:id/invoice', ctrl.downloadInvoice);
router.patch('/:id/status', authorize('supplier', 'admin'), ctrl.updateStatus);
router.get('/:id', ctrl.getOne);

export default router;
