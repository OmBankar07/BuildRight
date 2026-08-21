import PDFDocument from 'pdfkit';
import { asyncHandler } from '../../middleware/errorHandler.js';
import Order from '../../models/Order.model.js';
import Product from '../../models/Product.model.js';
import Payment from '../../models/Payment.model.js';
import { getPagination, buildMeta } from '../../utils/pagination.js';
import { notify, notifyMany } from '../notification/notification.service.js';
import { logActivity } from '../../services/auditLog.service.js';

const DELIVERY_FEE_THRESHOLD = 5000; // free delivery above this subtotal
const FLAT_DELIVERY_FEE = 150;

// @route POST /api/orders  (customer — creates from a list of {productId, qty})
export const create = asyncHandler(async (req, res) => {
  const { items = [], shippingAddress, paymentMethod = 'cod' } = req.body;
  if (!items.length) return res.status(400).json({ message: 'Your cart is empty' });
  if (!shippingAddress?.line1 || !shippingAddress?.city || !shippingAddress?.pincode) {
    return res.status(400).json({ message: 'A complete shipping address is required' });
  }

  const productIds = items.map((i) => i.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  if (products.length !== items.length) {
    return res.status(400).json({ message: 'One or more products in your cart are no longer available' });
  }

  const orderItems = [];
  let subtotal = 0;
  for (const item of items) {
    const product = products.find((p) => String(p._id) === String(item.productId));
    const qty = Math.max(1, Number(item.qty) || 1);
    if (product.stock < qty) {
      return res.status(400).json({ message: `Only ${product.stock} left in stock for "${product.name}"` });
    }
    orderItems.push({
      product: product._id, supplier: product.supplier, name: product.name,
      image: product.images?.[0], price: product.price, qty,
    });
    subtotal += product.price * qty;
  }

  const deliveryFee = subtotal >= DELIVERY_FEE_THRESHOLD ? 0 : FLAT_DELIVERY_FEE;
  const total = subtotal + deliveryFee;

  const order = await Order.create({
    customer: req.user._id,
    items: orderItems,
    shippingAddress,
    subtotal, deliveryFee, total,
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'pending' : 'paid',
    status: 'placed',
    trackingHistory: [{ status: 'placed', note: 'Order placed by customer' }],
  });

  // Decrement stock for each item
  await Promise.all(
    orderItems.map((item) =>
      Product.findByIdAndUpdate(item.product, {
        $inc: { stock: -item.qty },
      }).then(async () => {
        const p = await Product.findById(item.product);
        if (p && p.stock <= 0) {
          p.stock = Math.max(0, p.stock);
          p.status = 'out_of_stock';
          await p.save();
        }
      })
    )
  );

  await Payment.create({
    order: order._id, customer: req.user._id, amount: total,
    method: paymentMethod === 'cod' ? 'cod' : 'razorpay',
    status: paymentMethod === 'cod' ? 'created' : 'success',
  });

  // Notify each distinct supplier of the new order
  const supplierIds = [...new Set(orderItems.map((i) => String(i.supplier)))];
  await notifyMany(supplierIds, {
    title: 'New Order Received',
    message: `Order #${order.orderNumber} — ${orderItems.length} item(s)`,
    type: 'order',
    link: `/supplier/orders`,
  });

  await logActivity({ actor: req.user, action: 'order.create', targetType: 'Order', targetId: order._id, message: order.orderNumber });
  res.status(201).json({ data: order });
});

// @route GET /api/orders/mine  (customer)
export const listMine = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = { customer: req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Order.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route GET /api/orders/supplier/mine  (supplier — orders containing their products)
export const listForSupplier = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 10);
  const filter = { 'items.supplier': req.user._id };
  if (req.query.status) filter.status = req.query.status;

  const [rawItems, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('customer', 'name phone'),
    Order.countDocuments(filter),
  ]);

  // Trim each order down to just this supplier's line items so the dashboard
  // doesn't leak other suppliers' products/pricing
  const items = rawItems.map((o) => ({
    _id: o._id, orderNumber: o.orderNumber, customer: o.customer, status: o.status,
    paymentStatus: o.paymentStatus, shippingAddress: o.shippingAddress, createdAt: o.createdAt,
    items: o.items.filter((i) => String(i.supplier) === String(req.user._id)),
  }));

  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route GET /api/orders/admin/all  (admin)
export const listAll = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 15);
  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.paymentStatus) filter.paymentStatus = req.query.paymentStatus;

  const [items, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate('customer', 'name email'),
    Order.countDocuments(filter),
  ]);
  res.json({ data: items, meta: buildMeta(total, page, limit) });
});

// @route GET /api/orders/:id  (owning customer, a supplier on the order, or admin)
export const getOne = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('customer', 'name email phone');
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const isOwner = String(order.customer._id) === String(req.user._id);
  const isSupplierOnOrder = order.items.some((i) => String(i.supplier) === String(req.user._id));
  if (req.user.role !== 'admin' && !isOwner && !isSupplierOnOrder) {
    return res.status(403).json({ message: 'You do not have permission to view this order' });
  }
  res.json({ data: order });
});

const VALID_TRANSITIONS = {
  placed: ['accepted', 'rejected', 'cancelled'],
  accepted: ['dispatched', 'cancelled'],
  dispatched: ['delivered'],
  delivered: [],
  rejected: [],
  cancelled: [],
};

// @route PATCH /api/orders/:id/status  (supplier on the order, or admin)
export const updateStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const isSupplierOnOrder = order.items.some((i) => String(i.supplier) === String(req.user._id));
  if (req.user.role !== 'admin' && !isSupplierOnOrder) {
    return res.status(403).json({ message: 'You do not have permission to update this order' });
  }
  if (!VALID_TRANSITIONS[order.status]?.includes(status) && req.user.role !== 'admin') {
    return res.status(400).json({ message: `Cannot move order from "${order.status}" to "${status}"` });
  }

  // Restock if rejected/cancelled
  if (['rejected', 'cancelled'].includes(status) && !['rejected', 'cancelled'].includes(order.status)) {
    await Promise.all(
      order.items.map((i) => Product.findByIdAndUpdate(i.product, { $inc: { stock: i.qty }, status: 'active' }))
    );
  }

  order.status = status;
  order.trackingHistory.push({ status, note: note || `Order marked as ${status}`, at: new Date() });
  if (status === 'delivered') order.paymentStatus = 'paid';
  await order.save();

  await notify(order.customer, {
    title: `Order ${status}`,
    message: `Your order #${order.orderNumber} is now "${status}"`,
    type: 'order',
    link: '/customer/orders',
  });
  await logActivity({ actor: req.user, action: 'order.status', targetType: 'Order', targetId: order._id, message: status });

  res.json({ data: order });
});

// @route GET /api/orders/:id/invoice  (owning customer or admin — PDF)
export const downloadInvoice = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('customer', 'name email');
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const isOwner = String(order.customer._id) === String(req.user._id);
  if (req.user.role !== 'admin' && !isOwner) {
    return res.status(403).json({ message: 'You do not have permission to view this invoice' });
  }

  const doc = new PDFDocument({ margin: 50 });
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=Invoice-${order.orderNumber}.pdf`);
  doc.pipe(res);

  doc.fontSize(22).fillColor('#0a1530').text('BuildRight', { continued: true }).fillColor('#f7941d').text(' Invoice');
  doc.moveDown(0.3).fontSize(10).fillColor('#666').text(`Order #${order.orderNumber}`);
  doc.text(`Date: ${order.createdAt.toDateString()}`);
  doc.moveDown(1);

  doc.fontSize(12).fillColor('#0a1530').text('Bill To');
  doc.fontSize(10).fillColor('#333').text(order.customer.name);
  doc.text(order.customer.email);
  doc.text(`${order.shippingAddress.line1}, ${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.pincode}`);
  doc.moveDown(1);

  doc.fontSize(12).fillColor('#0a1530').text('Items');
  doc.moveDown(0.3);
  order.items.forEach((item) => {
    doc.fontSize(10).fillColor('#333').text(`${item.name}  x${item.qty}  —  Rs. ${(item.price * item.qty).toLocaleString('en-IN')}`);
  });

  doc.moveDown(1);
  doc.fontSize(10).fillColor('#333').text(`Subtotal: Rs. ${order.subtotal.toLocaleString('en-IN')}`);
  doc.text(`Delivery: Rs. ${order.deliveryFee.toLocaleString('en-IN')}`);
  doc.fontSize(13).fillColor('#f7941d').text(`Total: Rs. ${order.total.toLocaleString('en-IN')}`);
  doc.moveDown(1);
  doc.fontSize(9).fillColor('#999').text(`Payment: ${order.paymentMethod.toUpperCase()} — ${order.paymentStatus}`);

  doc.end();
});
