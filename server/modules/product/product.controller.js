import mongoose from 'mongoose';
import { asyncHandler } from '../../middleware/errorHandler.js';
import Product from '../../models/Product.model.js';
import { slugify, uniqueSlug } from '../../utils/slugify.js';
import { getPagination, buildMeta } from '../../utils/pagination.js';
import { filesToUrls, compressUploaded } from '../../middleware/upload.js';
import { logActivity } from '../../services/auditLog.service.js';
import { buildSearchFilter } from '../../utils/search.js';
// @route GET /api/products  (public catalog — active products from approved suppliers only)
export const list = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12, 60);
  const { category, q, minPrice, maxPrice, sort } = req.query;

  const filter = { status: 'active' };
  if (category && mongoose.Types.ObjectId.isValid(category)) {
    filter.category = new mongoose.Types.ObjectId(category);
  }
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (q) Object.assign(filter, buildSearchFilter(q));

  const sortMap = {
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    rating: { ratingAvg: -1 },
    newest: { createdAt: -1 },
  };

  // Only show products whose supplier is active + approved
  const approvedSupplierFilter = { 'supplier.status': 'active' };

  const pipeline = [
    { $match: filter },
    { $lookup: { from: 'users', localField: 'supplier', foreignField: '_id', as: 'supplier' } },
    { $unwind: '$supplier' },
    { $match: { 'supplier.status': 'active', 'supplier.supplierProfile.approved': true } },
    { $sort: sortMap[sort] || { createdAt: -1 } },
    { $skip: skip },
    { $limit: limit },
    {
      $project: {
        name: 1, slug: 1, description: 1, category: 1, brand: 1, price: 1, unit: 1,
        stock: 1, images: 1, status: 1, ratingAvg: 1, ratingCount: 1, createdAt: 1,
        'supplier._id': 1, 'supplier.name': 1, 'supplier.supplierProfile.companyName': 1,
      },
    },
  ];

  const [items, totalAgg] = await Promise.all([
    Product.aggregate(pipeline),
    Product.aggregate([
      { $match: filter },
      { $lookup: { from: 'users', localField: 'supplier', foreignField: '_id', as: 'supplier' } },
      { $unwind: '$supplier' },
      { $match: { 'supplier.status': 'active', 'supplier.supplierProfile.approved': true } },
      { $count: 'total' },
    ]),
  ]);

  const total = totalAgg[0]?.total || 0;
  const populated = await Product.populate(items, { path: 'category', select: 'name slug icon' });

  res.json({ data: populated, meta: buildMeta(total, page, limit) });
});

// @route GET /api/products/:idOrSlug  (public)
export const getOne = asyncHandler(async (req, res) => {
  const { idOrSlug } = req.params;
  const query = idOrSlug.match(/^[0-9a-fA-F]{24}$/) ? { _id: idOrSlug } : { slug: idOrSlug };
  const product = await Product.findOne(query)
    .populate('category', 'name slug icon')
    .populate('supplier', 'name supplierProfile.companyName supplierProfile.rating');
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json({ data: product });
});

// @route GET /api/products/mine/list  (supplier — own products, any status)
export const listMine = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 12, 60);
  const filter = { supplier: req.user._id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.q) Object.assign(filter, buildSearchFilter(req.query.q));

  const [items, total] = await Promise.all([
    Product.find(filter).populate('category', 'name slug').sort({ createdAt: -1 }).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// Specifications arrive as a JSON string over multipart/form-data (e.g. '{"Grade":"53","Weight":"50kg"}')
const parseSpecs = (raw) => {
  if (!raw || typeof raw !== 'string') return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};

// @route POST /api/products  (supplier only — must be approved)
export const create = asyncHandler(async (req, res) => {
  if (!req.user.supplierProfile?.approved) {
    return res.status(403).json({ message: 'Your supplier account is still pending admin approval' });
  }
  const { name, description, category, brand, price, unit, stock, specifications } = req.body;
  if (!name || !description || !category || price === undefined) {
    return res.status(400).json({ message: 'Name, description, category and price are required' });
  }

  const base = slugify(name);
  const slug = (await Product.findOne({ slug: base })) ? uniqueSlug(name) : base;
  await compressUploaded(req);
  const images = filesToUrls(req);

  const product = await Product.create({
    name, slug, description, category, brand,
    price: Number(price), unit: unit || 'unit', stock: Number(stock) || 0,
    images, specifications: parseSpecs(specifications), supplier: req.user._id,
    status: Number(stock) > 0 ? 'active' : 'out_of_stock',
  });

  await logActivity({ actor: req.user, action: 'product.create', targetType: 'Product', targetId: product._id, message: name });
  res.status(201).json({ data: product });
});

const assertOwnerOrAdmin = (product, user) => {
  if (user.role === 'admin') return true;
  return String(product.supplier) === String(user._id);
};

// @route PUT /api/products/:id  (owning supplier or admin)
export const update = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (!assertOwnerOrAdmin(product, req.user)) {
    return res.status(403).json({ message: 'You do not have permission to edit this product' });
  }

  const fields = ['name', 'description', 'category', 'brand', 'price', 'unit', 'stock', 'status'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) product[f] = f === 'price' || f === 'stock' ? Number(req.body[f]) : req.body[f];
  });
  if (req.body.specifications !== undefined) {
    const parsed = parseSpecs(req.body.specifications);
    if (parsed) product.specifications = parsed;
  }
  if (req.body.name) product.slug = slugify(req.body.name);

  await compressUploaded(req);
  const newImages = filesToUrls(req);
  if (newImages.length) product.images = [...product.images, ...newImages];
  if (req.body.removeImages) {
    const toRemove = JSON.parse(req.body.removeImages);
    product.images = product.images.filter((img) => !toRemove.includes(img));
  }
  if (product.stock === 0 && product.status === 'active') product.status = 'out_of_stock';
  if (product.stock > 0 && product.status === 'out_of_stock') product.status = 'active';

  await product.save();
  await logActivity({ actor: req.user, action: 'product.update', targetType: 'Product', targetId: product._id });
  res.json({ data: product });
});

// @route PATCH /api/products/:id/stock  (owning supplier or admin — quick stock update)
export const updateStock = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (!assertOwnerOrAdmin(product, req.user)) {
    return res.status(403).json({ message: 'You do not have permission to edit this product' });
  }
  const { stock } = req.body;
  if (stock === undefined || Number(stock) < 0) return res.status(400).json({ message: 'A valid stock quantity is required' });

  product.stock = Number(stock);
  product.status = product.stock === 0 ? 'out_of_stock' : 'active';
  await product.save();
  res.json({ data: product });
});

// @route DELETE /api/products/:id  (owning supplier or admin)
export const remove = asyncHandler(async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  if (!assertOwnerOrAdmin(product, req.user)) {
    return res.status(403).json({ message: 'You do not have permission to delete this product' });
  }
  await product.deleteOne();
  await logActivity({ actor: req.user, action: 'product.delete', targetType: 'Product', targetId: req.params.id, message: product.name });
  res.json({ message: 'Product deleted' });
});
