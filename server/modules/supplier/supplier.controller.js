import { asyncHandler } from '../../middleware/errorHandler.js';
import User from '../auth/User.model.js';
import Product from '../../models/Product.model.js';
import Order from '../../models/Order.model.js';
import { fileToUrl, compressUploaded } from '../../middleware/upload.js';
import { parseJSONField } from '../../utils/parseJSON.js';
import { getPagination, buildMeta } from '../../utils/pagination.js';

// @route GET /api/supplier/directory  (public — every approved, active supplier)
export const listPublicSuppliers = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12, 60);
  const filter = { role: 'supplier', status: 'active', 'supplierProfile.approved': true };
  if (req.query.q) filter.$or = [
    { name: new RegExp(req.query.q, 'i') },
    { 'supplierProfile.companyName': new RegExp(req.query.q, 'i') },
  ];

  const [suppliers, total] = await Promise.all([
    User.find(filter)
      .select('name avatar supplierProfile address createdAt')
      .sort({ 'supplierProfile.rating': -1 })
      .skip(skip).limit(limit),
    User.countDocuments(filter),
  ]);

  const counts = await Product.aggregate([
    { $match: { supplier: { $in: suppliers.map((s) => s._id) }, status: 'active' } },
    { $group: { _id: '$supplier', count: { $sum: 1 } } },
  ]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));

  const data = suppliers.map((s) => ({
    _id: s._id,
    name: s.name,
    avatar: s.avatar,
    companyName: s.supplierProfile?.companyName,
    rating: s.supplierProfile?.rating || 0,
    city: s.address?.city,
    state: s.address?.state,
    memberSince: s.createdAt,
    productCount: countMap[String(s._id)] || 0,
  }));

  res.json({ data, meta: buildMeta(total, page, limit) });
});

// @route GET /api/supplier/directory/:id  (public — one supplier's public profile + their active products)
export const getPublicSupplier = asyncHandler(async (req, res) => {
  const supplier = await User.findOne({
    _id: req.params.id, role: 'supplier', status: 'active', 'supplierProfile.approved': true,
  }).select('name avatar supplierProfile address createdAt');
  if (!supplier) return res.status(404).json({ message: 'Supplier not found' });

  const products = await Product.find({ supplier: supplier._id, status: 'active' })
    .select('name slug price unit images ratingAvg category')
    .populate('category', 'name')
    .limit(24);

  res.json({
    data: {
      _id: supplier._id,
      name: supplier.name,
      avatar: supplier.avatar,
      companyName: supplier.supplierProfile?.companyName,
      rating: supplier.supplierProfile?.rating || 0,
      city: supplier.address?.city,
      state: supplier.address?.state,
      memberSince: supplier.createdAt,
      products,
    },
  });
});

// @route GET /api/supplier/ai-insights
// Real analytics computed from this supplier's actual products and order
// history — not a simulation. "AI" here means the same kind of deterministic,
// rule-based analysis as the cost estimator (category price comparison,
// sales-velocity stockout projection), not a trained model, but it's
// computed from genuine data rather than a fixed demo dataset.
export const aiInsights = asyncHandler(async (req, res) => {
  const supplierId = req.user._id;
  const products = await Product.find({ supplier: supplierId, status: { $ne: 'inactive' } })
    .populate('category', 'name');

  if (products.length === 0) {
    return res.json({ data: null });
  }

  const eightWeeksAgo = new Date(Date.now() - 8 * 7 * 24 * 60 * 60 * 1000);

  // Real units sold + revenue per product, counted from orders that have
  // actually progressed (not just "placed" and possibly about to be
  // rejected), over the last 8 weeks.
  const salesAgg = await Order.aggregate([
    { $match: { 'items.supplier': supplierId, createdAt: { $gte: eightWeeksAgo }, status: { $in: ['accepted', 'dispatched', 'delivered'] } } },
    { $unwind: '$items' },
    { $match: { 'items.supplier': supplierId } },
    { $group: { _id: '$items.product', totalQty: { $sum: '$items.qty' }, totalRevenue: { $sum: { $multiply: ['$items.price', '$items.qty'] } } } },
  ]);
  const salesMap = Object.fromEntries(salesAgg.map((s) => [String(s._id), s]));

  // Category average price across every active listing platform-wide (not
  // just this supplier's own), so "priced above/below market" is a real
  // comparison against competitors, not against yourself.
  const categoryIds = [...new Set(products.map((p) => p.category?._id).filter(Boolean))];
  const categoryAvgAgg = await Product.aggregate([
    { $match: { category: { $in: categoryIds }, status: 'active' } },
    { $group: { _id: '$category', avgPrice: { $avg: '$price' } } },
  ]);
  const categoryAvgMap = Object.fromEntries(categoryAvgAgg.map((c) => [String(c._id), c.avgPrice]));

  const priceOptimization = products.map((p) => {
    const catAvg = categoryAvgMap[String(p.category?._id)] || p.price;
    const percentageVsCategory = catAvg ? Math.round(((p.price - catAvg) / catAvg) * 1000) / 10 : 0;
    let recommendation = 'MAINTAIN';
    if (percentageVsCategory < -10) recommendation = 'INCREASE';
    else if (percentageVsCategory > 15) recommendation = 'DECREASE';
    return {
      id: p._id, name: p.name, category: p.category?.name,
      currentPrice: p.price, categoryAvgPrice: Math.round(catAvg),
      percentageVsCategory, recommendation,
    };
  });

  const inventoryAlerts = products
    .map((p) => {
      const sold = salesMap[String(p._id)]?.totalQty || 0;
      const avgWeeklySale = Math.round((sold / 8) * 10) / 10;
      const weeksUntilStockout = avgWeeklySale > 0 ? Math.round((p.stock / avgWeeklySale) * 10) / 10 : null;
      let status = 'HEALTHY';
      if (p.stock === 0) status = 'OUT_OF_STOCK';
      else if (weeksUntilStockout !== null && weeksUntilStockout < 2) status = 'CRITICAL';
      else if (weeksUntilStockout !== null && weeksUntilStockout < 4) status = 'WARNING';
      return {
        id: p._id, name: p.name, currentStock: p.stock, unit: p.unit, avgWeeklySale,
        weeksUntilStockout, status,
        suggestedReorder: avgWeeklySale > 0 ? Math.ceil(avgWeeklySale * 4) : null,
      };
    })
    .sort((a, b) => (a.weeksUntilStockout ?? 999) - (b.weeksUntilStockout ?? 999));

  const topProducts = products
    .map((p) => ({
      id: p._id, name: p.name, category: p.category?.name,
      revenue: salesMap[String(p._id)]?.totalRevenue || 0,
      unitsSold: salesMap[String(p._id)]?.totalQty || 0,
    }))
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5);

  const totalRevenue8wk = salesAgg.reduce((sum, s) => sum + s.totalRevenue, 0);
  const revenueByCategory = {};
  products.forEach((p) => {
    const rev = salesMap[String(p._id)]?.totalRevenue || 0;
    const cat = p.category?.name || 'Uncategorized';
    revenueByCategory[cat] = (revenueByCategory[cat] || 0) + rev;
  });
  const bestCategory = Object.entries(revenueByCategory).sort((a, b) => b[1] - a[1])[0]?.[0] || products[0].category?.name;

  const criticalAlert = inventoryAlerts.find((a) => a.status === 'CRITICAL' || a.status === 'OUT_OF_STOCK');
  const biggestGap = [...priceOptimization].sort((a, b) => Math.abs(b.percentageVsCategory) - Math.abs(a.percentageVsCategory))[0];
  const topOpportunity = criticalAlert
    ? `${criticalAlert.name} is ${criticalAlert.status === 'OUT_OF_STOCK' ? 'out of stock right now' : `only ${criticalAlert.weeksUntilStockout} weeks from selling out`} — restock soon to avoid losing sales.`
    : biggestGap && Math.abs(biggestGap.percentageVsCategory) > 10
    ? `${biggestGap.name} is priced ${Math.abs(biggestGap.percentageVsCategory)}% ${biggestGap.percentageVsCategory > 0 ? 'above' : 'below'} the category average — worth reviewing.`
    : 'Your pricing and stock levels are in good shape across your catalog right now.';

  res.json({
    data: {
      priceOptimization,
      inventoryAlerts,
      topProducts,
      marketInsights: {
        totalRevenue8wk,
        bestCategory,
        topOpportunity,
        productCount: products.length,
      },
    },
  });
});

// @route GET /api/supplier/dashboard-stats
export const dashboardStats = asyncHandler(async (req, res) => {
  const supplierId = req.user._id;

  const [productCount, pendingOrders, allOrders, topProducts, statusAgg] = await Promise.all([
    Product.countDocuments({ supplier: supplierId }),
    Order.countDocuments({ 'items.supplier': supplierId, status: 'placed' }),
    Order.find({ 'items.supplier': supplierId, status: { $in: ['delivered', 'dispatched', 'accepted'] } }),
    Product.find({ supplier: supplierId }).sort({ ratingAvg: -1, stock: -1 }).limit(5),
    Order.aggregate([
      { $match: { 'items.supplier': supplierId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
  ]);

  // Revenue is computed only from this supplier's line items within each order
  let monthlySales = 0;
  let totalRevenue = 0;
  const salesByMonth = {};
  const now = new Date();
  allOrders.forEach((order) => {
    order.items
      .filter((i) => String(i.supplier) === String(supplierId))
      .forEach((i) => {
        const amount = i.price * i.qty;
        if (order.status === 'delivered') totalRevenue += amount;
        const created = new Date(order.createdAt);
        if (created.getMonth() === now.getMonth() && created.getFullYear() === now.getFullYear()) {
          monthlySales += amount;
        }
        const key = `${created.getFullYear()}-${String(created.getMonth() + 1).padStart(2, '0')}`;
        salesByMonth[key] = (salesByMonth[key] || 0) + amount;
      });
  });

  const salesChart = Object.entries(salesByMonth)
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .slice(-6)
    .map(([month, total]) => ({ month, total }));

  const statusBreakdown = Object.fromEntries(statusAgg.map((s) => [s._id, s.count]));

  res.json({
    data: {
      productCount, pendingOrders, monthlySales, totalRevenue,
      avgRating: req.user.supplierProfile?.rating || 0,
      topProducts, salesChart, statusBreakdown,
    },
  });
});

// @route GET /api/supplier/customers  (customers who've ordered this supplier's products)
export const listCustomers = asyncHandler(async (req, res) => {
  const supplierId = req.user._id;
  const rows = await Order.aggregate([
    { $match: { 'items.supplier': supplierId } },
    { $unwind: '$items' },
    { $match: { 'items.supplier': supplierId } },
    {
      $group: {
        _id: '$customer',
        totalOrders: { $addToSet: '$_id' },
        totalSpent: { $sum: { $multiply: ['$items.price', '$items.qty'] } },
        lastOrderAt: { $max: '$createdAt' },
      },
    },
    { $project: { totalOrders: { $size: '$totalOrders' }, totalSpent: 1, lastOrderAt: 1 } },
    { $sort: { lastOrderAt: -1 } },
    {
      $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'customer' },
    },
    { $unwind: '$customer' },
    { $project: { totalOrders: 1, totalSpent: 1, lastOrderAt: 1, 'customer.name': 1, 'customer.email': 1, 'customer.phone': 1 } },
  ]);
  res.json({ data: rows });
});

// @route PUT /api/supplier/profile
export const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, address, companyName, gstNumber } = req.body;
  const user = await User.findById(req.user._id);
  if (name) user.name = name;
  if (phone) user.phone = phone;
  const parsedAddress = parseJSONField(address);
  if (parsedAddress) user.address = { ...user.address, ...parsedAddress };
  user.supplierProfile = user.supplierProfile || {};
  if (companyName) user.supplierProfile.companyName = companyName;
  if (gstNumber) user.supplierProfile.gstNumber = gstNumber;
  await compressUploaded(req, 500); // avatars only need to be small
  const avatarUrl = fileToUrl(req);
  if (avatarUrl) user.avatar = avatarUrl;
  await user.save();
  res.json({ data: user.toSafeObject() });
});
