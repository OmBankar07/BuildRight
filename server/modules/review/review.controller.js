import mongoose from 'mongoose';
import { asyncHandler } from '../../middleware/errorHandler.js';
import Review from '../../models/Review.model.js';
import Product from '../../models/Product.model.js';
import { default as User } from '../auth/User.model.js';
import { getPagination, buildMeta } from '../../utils/pagination.js';

// .aggregate() doesn't auto-cast query values the way .find() does, so a
// bare id string here would never match the real ObjectId stored on each
// review — ratings were silently resetting to 0 on every submission before
// this normalized the input.
const toObjectId = (id) => {
  if (!id) return null;
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return new mongoose.Types.ObjectId(id);
};

const recalcProductRating = async (productId) => {
  const id = toObjectId(productId);
  if (!id) return;
  const stats = await Review.aggregate([
    { $match: { product: id } },
    { $group: { _id: '$product', avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  const { avg = 0, count = 0 } = stats[0] || {};
  await Product.findByIdAndUpdate(id, { ratingAvg: Math.round(avg * 10) / 10, ratingCount: count });
};

const recalcSupplierRating = async (supplierId) => {
  const id = toObjectId(supplierId);
  if (!id) return;
  const stats = await Review.aggregate([
    { $match: { supplier: id } },
    { $group: { _id: '$supplier', avg: { $avg: '$rating' } } },
  ]);
  const { avg = 0 } = stats[0] || {};
  await User.findByIdAndUpdate(id, { 'supplierProfile.rating': Math.round(avg * 10) / 10 });
};

// @route POST /api/reviews  (customer)
export const create = asyncHandler(async (req, res) => {
  const { supplier, product, order, rating, comment } = req.body;
  if (!rating || (!supplier && !product)) {
    return res.status(400).json({ message: 'A rating and either a supplier or product is required' });
  }
  const review = await Review.create({ customer: req.user._id, supplier, product, order, rating, comment });
  await recalcProductRating(product);
  await recalcSupplierRating(supplier);
  res.status(201).json({ data: review });
});

// @route GET /api/reviews/product/:productId  (public)
export const listByProduct = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = { product: req.params.productId };
  const [items, total] = await Promise.all([
    Review.find(filter).populate('customer', 'name avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route GET /api/reviews/supplier/:supplierId  (public)
export const listBySupplier = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = { supplier: req.params.supplierId };
  const [items, total] = await Promise.all([
    Review.find(filter).populate('customer', 'name avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Review.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route DELETE /api/reviews/:id  (owning customer or admin)
export const remove = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) return res.status(404).json({ message: 'Review not found' });
  if (req.user.role !== 'admin' && String(review.customer) !== String(req.user._id)) {
    return res.status(403).json({ message: 'You do not have permission to delete this review' });
  }
  await review.deleteOne();
  await recalcProductRating(review.product);
  await recalcSupplierRating(review.supplier);
  res.json({ message: 'Review deleted' });
});
