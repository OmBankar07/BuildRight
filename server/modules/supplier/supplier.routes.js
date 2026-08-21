import { Router } from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { uploadAvatar } from '../../middleware/upload.js';
import * as ctrl from './supplier.controller.js';
import * as customerCtrl from '../customer/customer.controller.js';

const router = Router();

// Public — must be registered before the protect/authorize gate below
router.get('/directory', ctrl.listPublicSuppliers);
router.get('/directory/:id', ctrl.getPublicSupplier);

router.use(protect, authorize('supplier'));

router.get('/dashboard-stats', ctrl.dashboardStats);
router.get('/ai-insights', ctrl.aiInsights);
router.get('/customers', ctrl.listCustomers);
router.put('/profile', uploadAvatar, ctrl.updateProfile);
router.put('/change-password', customerCtrl.changePassword);
router.put('/preferences', customerCtrl.updatePreferences);

export default router;
