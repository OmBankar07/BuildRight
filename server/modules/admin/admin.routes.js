import { Router } from 'express';
import { protect, authorize } from '../../middleware/auth.js';
import { uploadAvatar } from '../../middleware/upload.js';
import * as ctrl from './admin.controller.js';
import * as customerCtrl from '../customer/customer.controller.js';

const router = Router();
router.use(protect, authorize('admin'));

router.get('/dashboard-stats', ctrl.dashboardStats);

router.get('/users', ctrl.listUsers);
router.patch('/users/:id/block', ctrl.blockUser);
router.patch('/users/:id/unblock', ctrl.unblockUser);
router.delete('/users/:id', ctrl.deleteUser);

router.get('/suppliers/pending', ctrl.pendingSuppliers);
router.patch('/suppliers/:id/approve', ctrl.approveSupplier);
router.patch('/suppliers/:id/reject', ctrl.rejectSupplier);

router.get('/products', ctrl.listProducts);
router.patch('/products/:id/status', ctrl.setProductStatus);
router.delete('/products/:id', ctrl.deleteProduct);

router.get('/orders', ctrl.listOrders);

router.get('/contact-messages', ctrl.listContactMessages);
router.patch('/contact-messages/:id/resolve', ctrl.resolveContactMessage);
router.delete('/contact-messages/:id', ctrl.deleteContactMessage);

router.get('/reviews', ctrl.listReviews);
router.delete('/reviews/:id', ctrl.deleteReview);

router.get('/categories', ctrl.listCategoriesAdmin);

router.get('/activity-log', ctrl.activityLog);

router.get('/export/users', ctrl.exportUsers);
router.get('/export/orders', ctrl.exportOrders);

// Admin's own profile/password reuse the same handlers as customer/supplier
router.put('/profile', uploadAvatar, customerCtrl.updateProfile);
router.put('/change-password', customerCtrl.changePassword);
router.put('/preferences', customerCtrl.updatePreferences);

export default router;
