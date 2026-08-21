import { asyncHandler } from '../../middleware/errorHandler.js';
import Category from '../../models/Category.model.js';
import Product from '../../models/Product.model.js';
import { slugify, uniqueSlug } from '../../utils/slugify.js';
import { logActivity } from '../../services/auditLog.service.js';

// @route GET /api/categories  (public — active only, unless ?all=true from an admin)
export const list = asyncHandler(async (req, res) => {
  const showAll = req.query.all === 'true' && req.user?.role === 'admin';
  const filter = showAll ? {} : { isActive: true };
  const categories = await Category.find(filter).sort({ name: 1 });

  // Attach a live product count — useful for the category grid & admin table
  const counts = await Product.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]);
  const countMap = Object.fromEntries(counts.map((c) => [String(c._id), c.count]));
  const data = categories.map((c) => ({ ...c.toObject(), productCount: countMap[String(c._id)] || 0 }));

  res.json({ data });
});

// @route GET /api/categories/:slug  (public)
export const getOne = asyncHandler(async (req, res) => {
  const category = await Category.findOne({ slug: req.params.slug });
  if (!category) return res.status(404).json({ message: 'Category not found' });
  res.json({ data: category });
});

// @route POST /api/categories  (admin only)
export const create = asyncHandler(async (req, res) => {
  const { name, icon, image, description } = req.body;
  if (!name) return res.status(400).json({ message: 'Category name is required' });

  const base = slugify(name);
  const slug = (await Category.findOne({ slug: base })) ? uniqueSlug(name) : base;
  const category = await Category.create({ name, slug, icon, image, description });

  await logActivity({ actor: req.user, action: 'category.create', targetType: 'Category', targetId: category._id, message: name });
  res.status(201).json({ data: category });
});

// @route PUT /api/categories/:id  (admin only)
export const update = asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });

  ['name', 'icon', 'image', 'description', 'isActive'].forEach((field) => {
    if (req.body[field] !== undefined) category[field] = req.body[field];
  });
  if (req.body.name) category.slug = slugify(req.body.name);
  await category.save();

  await logActivity({ actor: req.user, action: 'category.update', targetType: 'Category', targetId: category._id });
  res.json({ data: category });
});

// @route DELETE /api/categories/:id  (admin only)
export const remove = asyncHandler(async (req, res) => {
  const inUse = await Product.countDocuments({ category: req.params.id });
  if (inUse > 0) {
    return res.status(400).json({ message: `Cannot delete — ${inUse} product(s) still use this category` });
  }
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return res.status(404).json({ message: 'Category not found' });

  await logActivity({ actor: req.user, action: 'category.delete', targetType: 'Category', targetId: req.params.id, message: category.name });
  res.json({ message: 'Category deleted' });
});
