import { Router } from 'express';
import { protect } from '../../middleware/auth.js';
import { uploadAvatar } from '../../middleware/upload.js';
import * as ctrl from './customer.controller.js';

const router = Router();
router.use(protect);

router.get('/dashboard-stats', ctrl.dashboardStats);
router.get('/wishlist', ctrl.getWishlist);
router.post('/wishlist/:productId', ctrl.addToWishlist);
router.delete('/wishlist/:productId', ctrl.removeFromWishlist);
router.put('/profile', uploadAvatar, ctrl.updateProfile);
router.put('/change-password', ctrl.changePassword);
router.put('/preferences', ctrl.updatePreferences);

export default router;
