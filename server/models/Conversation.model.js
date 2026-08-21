import mongoose from 'mongoose';

// One thread per (customer, supplier, product) — the chat always starts
// from a product card, so each product a customer asks about gets its own
// thread with that supplier.
const conversationSchema = new mongoose.Schema(
  {
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
    lastMessage: { type: String, trim: true },
    lastMessageAt: { type: Date, default: Date.now },
    lastSenderRole: { type: String, enum: ['customer', 'supplier'] },
    customerUnread: { type: Number, default: 0 },
    supplierUnread: { type: Number, default: 0 },
  },
  { timestamps: true }
);

conversationSchema.index({ customer: 1, supplier: 1, product: 1 }, { unique: true });
conversationSchema.index({ supplier: 1, lastMessageAt: -1 });
conversationSchema.index({ customer: 1, lastMessageAt: -1 });

export default mongoose.model('Conversation', conversationSchema);
