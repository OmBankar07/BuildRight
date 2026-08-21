import mongoose from 'mongoose';

// A real, lightweight activity/security log — every sensitive action (login,
// admin change, supplier approval, order status change) writes one row here.
// This backs the Admin "Activity Logs" / "Security Logs" / "Login Logs" screens
// with genuine data instead of a simulated monitoring dashboard.
const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorEmail: String,
    actorRole: String,
    action: { type: String, required: true }, // e.g. 'login', 'user.block', 'supplier.approve', 'product.delete'
    targetType: String, // 'User' | 'Product' | 'Order' | ...
    targetId: mongoose.Schema.Types.ObjectId,
    message: String,
    ip: String,
  },
  { timestamps: true }
);

auditLogSchema.index({ createdAt: -1 });

export default mongoose.model('AuditLog', auditLogSchema);
