import AuditLog from '../models/AuditLog.model.js';

// Fire-and-forget audit log write — never throws into the caller's request flow.
export const logActivity = async ({ actor, action, targetType, targetId, message, ip }) => {
  try {
    await AuditLog.create({
      actor: actor?._id,
      actorEmail: actor?.email,
      actorRole: actor?.role,
      action,
      targetType,
      targetId,
      message,
      ip,
    });
  } catch (err) {
    console.error('Audit log write failed:', err.message);
  }
};
