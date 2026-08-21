import { asyncHandler } from '../../middleware/errorHandler.js';
import User from '../auth/User.model.js';
import Product from '../../models/Product.model.js';
import Order from '../../models/Order.model.js';
import Category from '../../models/Category.model.js';
import ContactMessage from '../../models/ContactMessage.model.js';
import Review from '../../models/Review.model.js';
import AuditLog from '../../models/AuditLog.model.js';
import { getPagination, buildMeta } from '../../utils/pagination.js';
import { toCSV } from '../../utils/csv.js';
import { notify } from '../notification/notification.service.js';
import { logActivity } from '../../services/auditLog.service.js';
import { buildSearchFilter } from '../../utils/search.js';

// ---------- Dashboard ----------

// @route GET /api/admin/dashboard-stats
export const dashboardStats = asyncHandler(async (req, res) => {
  const [userCount, supplierCount, pendingSuppliers, productCount, orderCount, deliveredOrders, statusAgg, topSuppliers] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    User.countDocuments({ role: 'supplier' }),
    User.countDocuments({ role: 'supplier', 'supplierProfile.approved': false }),
    Product.countDocuments(),
    Order.countDocuments(),
    Order.find({ status: 'delivered' }).select('total createdAt'),
    Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Order.aggregate([
      { $match: { status: 'delivered' } },
      { $unwind: '$items' },
      { $group: { _id: '$items.supplier', revenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'supplier' } },
      { $unwind: '$supplier' },
      { $project: { revenue: 1, name: '$supplier.supplierProfile.companyName', fallbackName: '$supplier.name' } },
    ]),
  ]);

  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

  const revenueByMonth = {};
  deliveredOrders.forEach((o) => {
    const d = new Date(o.createdAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    revenueByMonth[key] = (revenueByMonth[key] || 0) + o.total;
  });
  const revenueChart = Object.entries(revenueByMonth)
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .slice(-6)
    .map(([month, total]) => ({ month, total }));

  const orderStatusBreakdown = Object.fromEntries(statusAgg.map((s) => [s._id, s.count]));
  const topSuppliersByRevenue = topSuppliers.map((s) => ({ name: s.name || s.fallbackName, revenue: s.revenue }));

  const recentActivity = await AuditLog.find().sort({ createdAt: -1 }).limit(10);

  res.json({
    data: {
      userCount, supplierCount, pendingSuppliers, productCount, orderCount,
      totalRevenue, revenueChart, orderStatusBreakdown, topSuppliersByRevenue, recentActivity,
    },
  });
});

// ---------- Users ----------

// @route GET /api/admin/users
export const listUsers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 15);
  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) filter.$or = [
    { name: new RegExp(req.query.q, 'i') },
    { email: new RegExp(req.query.q, 'i') },
  ];

  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route PATCH /api/admin/users/:id/block
export const blockUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { status: 'blocked' }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  await logActivity({ actor: req.user, action: 'user.block', targetType: 'User', targetId: user._id, message: user.email });
  res.json({ data: user });
});

// @route PATCH /api/admin/users/:id/unblock
export const unblockUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { status: 'active' }, { new: true });
  if (!user) return res.status(404).json({ message: 'User not found' });
  await logActivity({ actor: req.user, action: 'user.unblock', targetType: 'User', targetId: user._id, message: user.email });
  res.json({ data: user });
});

// @route DELETE /api/admin/users/:id
export const deleteUser = asyncHandler(async (req, res) => {
  if (String(req.params.id) === String(req.user._id)) {
    return res.status(400).json({ message: 'You cannot delete your own account' });
  }
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  await logActivity({ actor: req.user, action: 'user.delete', targetType: 'User', targetId: req.params.id, message: user.email });
  res.json({ message: 'User deleted' });
});

// ---------- Suppliers ----------

// @route GET /api/admin/suppliers/pending
export const pendingSuppliers = asyncHandler(async (req, res) => {
  const suppliers = await User.find({ role: 'supplier', 'supplierProfile.approved': false }).sort({ createdAt: -1 });
  res.json({ data: suppliers });
});

// @route PATCH /api/admin/suppliers/:id/approve
export const approveSupplier = asyncHandler(async (req, res) => {
  const supplier = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'supplier' },
    { status: 'active', 'supplierProfile.approved': true },
    { new: true }
  );
  if (!supplier) return res.status(404).json({ message: 'Supplier not found' });

  await notify(supplier._id, {
    title: 'Supplier Account Approved',
    message: 'Your supplier account has been approved. You can now list products.',
    type: 'approval',
    link: '/supplier',
  });
  await logActivity({ actor: req.user, action: 'supplier.approve', targetType: 'User', targetId: supplier._id, message: supplier.email });
  res.json({ data: supplier });
});

// @route PATCH /api/admin/suppliers/:id/reject
export const rejectSupplier = asyncHandler(async (req, res) => {
  const supplier = await User.findOneAndUpdate(
    { _id: req.params.id, role: 'supplier' },
    { status: 'blocked', 'supplierProfile.approved': false },
    { new: true }
  );
  if (!supplier) return res.status(404).json({ message: 'Supplier not found' });

  await notify(supplier._id, {
    title: 'Supplier Application Rejected',
    message: req.body.reason || 'Your supplier application was not approved. Contact support for details.',
    type: 'approval',
  });
  await logActivity({ actor: req.user, action: 'supplier.reject', targetType: 'User', targetId: supplier._id, message: supplier.email });
  res.json({ data: supplier });
});

// ---------- Products ----------

// @route GET /api/admin/products
export const listProducts = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 15);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) filter.$text = { $search: req.query.q };

  const [items, total] = await Promise.all([
    Product.find(filter).populate('supplier', 'name supplierProfile.companyName').populate('category', 'name').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route PATCH /api/admin/products/:id/status
export const setProductStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!['active', 'inactive', 'out_of_stock'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  const product = await Product.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await logActivity({ actor: req.user, action: 'product.status', targetType: 'Product', targetId: product._id, message: status });
  res.json({ data: product });
});

// @route DELETE /api/admin/products/:id
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByIdAndDelete(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  await logActivity({ actor: req.user, action: 'product.delete', targetType: 'Product', targetId: req.params.id, message: product.name });
  res.json({ message: 'Product deleted' });
});

// ---------- Orders ----------

// @route GET /api/admin/orders  — thin wrapper kept here too for a single admin-scoped surface
export const listOrders = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 15);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    Order.find(filter).populate('customer', 'name email').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// ---------- Contact messages ----------

// @route GET /api/admin/contact-messages
export const listContactMessages = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 15);
  const filter = {};
  if (req.query.resolved !== undefined) filter.resolved = req.query.resolved === 'true';

  const [items, total] = await Promise.all([
    ContactMessage.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    ContactMessage.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route PATCH /api/admin/contact-messages/:id/resolve
export const resolveContactMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndUpdate(req.params.id, { resolved: true }, { new: true });
  if (!msg) return res.status(404).json({ message: 'Message not found' });
  res.json({ data: msg });
});

// @route DELETE /api/admin/contact-messages/:id
export const deleteContactMessage = asyncHandler(async (req, res) => {
  const msg = await ContactMessage.findByIdAndDelete(req.params.id);
  if (!msg) return res.status(404).json({ message: 'Message not found' });
  res.json({ message: 'Message deleted' });
});

// ---------- Reviews ----------

// @route GET /api/admin/reviews
export const listReviews = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 15);
  const [items, total] = await Promise.all([
    Review.find()
      .populate('customer', 'name')
      .populate('product', 'name')
      .populate('supplier', 'name supplierProfile.companyName')
      .sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route DELETE /api/admin/reviews/:id
// Reuses the review module's own delete handler so ratings get recalculated
// the same way as a customer-initiated delete — see review.controller.js.
export { remove as deleteReview } from '../review/review.controller.js';

// ---------- Activity log ----------

// @route GET /api/admin/activity-log
// Real login/security/admin-action history — backs Activity Logs, Security Logs
// and Login Logs with genuine data instead of a simulated ops dashboard.
export const activityLog = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 25);
  const filter = {};
  if (req.query.action) filter.action = new RegExp(req.query.action, 'i');

  const [items, total] = await Promise.all([
    AuditLog.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    AuditLog.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// ---------- Export ----------

// @route GET /api/admin/export/users
export const exportUsers = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 });
  const csv = toCSV(users, [
    { label: 'Name', value: (u) => u.name },
    { label: 'Email', value: (u) => u.email },
    { label: 'Role', value: (u) => u.role },
    { label: 'Status', value: (u) => u.status },
    { label: 'Joined', value: (u) => u.createdAt.toISOString() },
  ]);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=buildright-users.csv');
  res.send(csv);
});

// @route GET /api/admin/export/orders
export const exportOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find().populate('customer', 'name email').sort({ createdAt: -1 });
  const csv = toCSV(orders, [
    { label: 'Order #', value: (o) => o.orderNumber },
    { label: 'Customer', value: (o) => o.customer?.name },
    { label: 'Email', value: (o) => o.customer?.email },
    { label: 'Total', value: (o) => o.total },
    { label: 'Status', value: (o) => o.status },
    { label: 'Payment', value: (o) => o.paymentStatus },
    { label: 'Date', value: (o) => o.createdAt.toISOString() },
  ]);
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=buildright-orders.csv');
  res.send(csv);
});

// ---------- Categories (thin re-export so admin has one surface; writes are in the category module) ----------
export const listCategoriesAdmin = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ data: categories });
});
