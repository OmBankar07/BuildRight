import { asyncHandler } from '../../middleware/errorHandler.js';
import Notification from '../../models/Notification.model.js';
import { getPagination, buildMeta } from '../../utils/pagination.js';

// @route GET /api/notifications
export const listMine = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 20);
  const filter = { user: req.user._id };
  if (req.query.unread === 'true') filter.read = false;

  const [items, total, unreadCount] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Notification.countDocuments(filter),
    Notification.countDocuments({ user: req.user._id, read: false }),
  ]);

  res.json({ data: items, unreadCount, meta: buildMeta(total, page, limit) });
});

// @route PATCH /api/notifications/:id/read
export const markRead = asyncHandler(async (req, res) => {
  const notif = await Notification.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    { read: true },
    { new: true }
  );
  if (!notif) return res.status(404).json({ message: 'Notification not found' });
  res.json({ data: notif });
});

// @route PATCH /api/notifications/read-all
export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true });
  res.json({ message: 'All notifications marked as read' });
});

// @route DELETE /api/notifications/:id
export const remove = asyncHandler(async (req, res) => {
  const notif = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id });
  if (!notif) return res.status(404).json({ message: 'Notification not found' });
  res.json({ message: 'Notification deleted' });
});
