import { asyncHandler } from '../../middleware/errorHandler.js';
import User from '../auth/User.model.js';
import Product from '../../models/Product.model.js';
import Order from '../../models/Order.model.js';
import { fileToUrl, compressUploaded } from '../../middleware/upload.js';
import { parseJSONField } from '../../utils/parseJSON.js';

// @route GET /api/customer/dashboard-stats
export const dashboardStats = asyncHandler(async (req, res) => {
  const customerId = req.user._id;
  const [orderCount, pendingOrders, wishlistCount, recentOrders, recommended] = await Promise.all([
    Order.countDocuments({ customer: customerId }),
    Order.countDocuments({ customer: customerId, status: { $in: ['placed', 'accepted', 'dispatched'] } }),
    User.findById(customerId).then((u) => u.wishlist?.length || 0),
    Order.find({ customer: customerId }).sort({ createdAt: -1 }).limit(5),
    Product.find({ status: 'active' }).sort({ ratingAvg: -1 }).limit(4),
  ]);

  res.json({
    data: { orderCount, pendingOrders, wishlistCount, recentOrders, recommended },
  });
});

// @route GET /api/customer/wishlist
export const getWishlist = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'category', select: 'name slug' },
  });
  res.json({ data: user.wishlist });
});

// @route POST /api/customer/wishlist/:productId
export const addToWishlist = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await User.findByIdAndUpdate(req.user._id, { $addToSet: { wishlist: product._id } });
  res.json({ message: 'Added to wishlist' });
});

// @route DELETE /api/customer/wishlist/:productId
export const removeFromWishlist = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { $pull: { wishlist: req.params.productId } });
  res.json({ message: 'Removed from wishlist' });
});

// @route PUT /api/customer/profile  (also used by supplier/admin — same shape)
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address } = req.body;
  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (phone) user.phone = phone;
  const parsedAddress = parseJSONField(address);
  if (parsedAddress) user.address = { ...user.address, ...parsedAddress };
  await compressUploaded(req, 500); // avatars only need to be small
  const avatarUrl = fileToUrl(req);
  if (avatarUrl) user.avatar = avatarUrl;
  await user.save();
  res.json({ data: user.toSafeObject() });
});

// @route PUT /api/customer/change-password
export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.comparePassword(currentPassword))) {
    return res.status(401).json({ message: 'Current password is incorrect' });
  }
  user.password = newPassword;
  await user.save();
  res.json({ message: 'Password updated successfully' });
});

// @route PUT /api/customer/preferences  (works for any role — settings toggles)
export const updatePreferences = asyncHandler(async (req, res) => {
  const { emailNotifications, reviewVisibility } = req.body;
  const user = await User.findById(req.user._id);
  user.preferences = user.preferences || {};
  if (emailNotifications !== undefined) user.preferences.emailNotifications = !!emailNotifications;
  if (reviewVisibility && ['public', 'private'].includes(reviewVisibility)) {
    user.preferences.reviewVisibility = reviewVisibility;
  }
  await user.save();
  res.json({ data: user.toSafeObject() });
});
