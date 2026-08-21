import mongoose from 'mongoose';
import { asyncHandler } from '../../middleware/errorHandler.js';
import Conversation from '../../models/Conversation.model.js';
import Message from '../../models/Message.model.js';
import Product from '../../models/Product.model.js';
import User from '../auth/User.model.js';
import { notify } from '../notification/notification.service.js';

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const populateConversation = (query) =>
  query
    .populate('customer', 'name avatar')
    .populate('supplier', 'name avatar supplierProfile.companyName')
    .populate('product', 'name images slug');

// @route POST /api/messages/start  (customer only)
// Finds or creates the thread for this customer+supplier+product and posts
// the opening message in a single call — this is what "Chat with Supplier"
// on a product card hits on first send.
export const startConversation = asyncHandler(async (req, res) => {
  const { supplierId, productId, message } = req.body;

  if (!supplierId || !isValidId(supplierId)) {
    return res.status(400).json({ message: 'A valid supplier is required' });
  }
  if (!message || !message.trim()) {
    return res.status(400).json({ message: 'A message is required' });
  }

  const supplier = await User.findOne({ _id: supplierId, role: 'supplier' });
  if (!supplier) return res.status(404).json({ message: 'Supplier not found' });

  let product = null;
  if (productId) {
    if (!isValidId(productId)) return res.status(400).json({ message: 'Invalid product' });
    product = await Product.findById(productId).select('name images supplier');
    if (!product) return res.status(404).json({ message: 'Product not found' });
  }

  let conversation = await Conversation.findOne({
    customer: req.user._id,
    supplier: supplier._id,
    product: product ? product._id : null,
  });

  if (!conversation) {
    conversation = await Conversation.create({
      customer: req.user._id,
      supplier: supplier._id,
      product: product ? product._id : null,
    });
  }

  const msg = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    senderRole: 'customer',
    text: message.trim(),
  });

  conversation.lastMessage = msg.text;
  conversation.lastMessageAt = msg.createdAt;
  conversation.lastSenderRole = 'customer';
  conversation.supplierUnread += 1;
  await conversation.save();

  await notify(supplier._id, {
    title: 'New message from a customer',
    message: product ? `${req.user.name} asked about ${product.name}` : `${req.user.name} sent you a message`,
    type: 'system',
    link: '/supplier/messages',
  });

  const populated = await populateConversation(Conversation.findById(conversation._id));
  res.status(201).json({ data: { conversation: populated, message: msg } });
});

// @route GET /api/messages/conversations  (customer or supplier — their own threads)
export const listConversations = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'supplier' ? { supplier: req.user._id } : { customer: req.user._id };
  const conversations = await populateConversation(Conversation.find(filter)).sort({ lastMessageAt: -1 });
  res.json({ data: conversations });
});

// @route GET /api/messages/conversations/:id  (participant only) — also marks read
export const getMessages = asyncHandler(async (req, res) => {
  if (!isValidId(req.params.id)) return res.status(404).json({ message: 'Conversation not found' });
  const conversation = await populateConversation(Conversation.findById(req.params.id));
  if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

  const isCustomer = String(conversation.customer._id) === String(req.user._id);
  const isSupplier = String(conversation.supplier._id) === String(req.user._id);
  if (!isCustomer && !isSupplier) {
    return res.status(403).json({ message: 'You do not have access to this conversation' });
  }

  const messages = await Message.find({ conversation: conversation._id }).sort({ createdAt: 1 });

  const readerRole = isCustomer ? 'customer' : 'supplier';
  const otherRole = readerRole === 'customer' ? 'supplier' : 'customer';
  await Message.updateMany(
    { conversation: conversation._id, senderRole: otherRole, read: false },
    { read: true }
  );
  if (readerRole === 'customer') conversation.customerUnread = 0;
  else conversation.supplierUnread = 0;
  await conversation.save();

  res.json({ data: { conversation, messages } });
});

// @route POST /api/messages/conversations/:id  (participant only) — reply in an existing thread
export const sendMessage = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text || !text.trim()) return res.status(400).json({ message: 'Message text is required' });
  if (!isValidId(req.params.id)) return res.status(404).json({ message: 'Conversation not found' });

  const conversation = await Conversation.findById(req.params.id);
  if (!conversation) return res.status(404).json({ message: 'Conversation not found' });

  const isCustomer = String(conversation.customer) === String(req.user._id);
  const isSupplier = String(conversation.supplier) === String(req.user._id);
  if (!isCustomer && !isSupplier) {
    return res.status(403).json({ message: 'You do not have access to this conversation' });
  }

  const senderRole = isCustomer ? 'customer' : 'supplier';
  const msg = await Message.create({
    conversation: conversation._id,
    sender: req.user._id,
    senderRole,
    text: text.trim(),
  });

  conversation.lastMessage = msg.text;
  conversation.lastMessageAt = msg.createdAt;
  conversation.lastSenderRole = senderRole;
  if (senderRole === 'customer') conversation.supplierUnread += 1;
  else conversation.customerUnread += 1;
  await conversation.save();

  const recipientId = senderRole === 'customer' ? conversation.supplier : conversation.customer;
  await notify(recipientId, {
    title: 'New message',
    message: `${req.user.name} replied to your conversation`,
    type: 'system',
    link: senderRole === 'customer' ? '/supplier/messages' : '/customer/messages',
  });

  res.status(201).json({ data: msg });
});

// @route GET /api/messages/unread-count  (customer or supplier) — for a nav badge
export const unreadCount = asyncHandler(async (req, res) => {
  const isSupplier = req.user.role === 'supplier';
  const filter = isSupplier ? { supplier: req.user._id } : { customer: req.user._id };
  const result = await Conversation.aggregate([
    { $match: filter },
    { $group: { _id: null, total: { $sum: isSupplier ? '$supplierUnread' : '$customerUnread' } } },
  ]);
  res.json({ data: { count: result[0]?.total || 0 } });
});
