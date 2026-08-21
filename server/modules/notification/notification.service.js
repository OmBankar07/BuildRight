import Notification from '../../models/Notification.model.js';
import User from '../auth/User.model.js';

// Internal helper other modules call to raise a notification for a user —
// e.g. order module calls this when status changes, admin module calls this
// when a supplier is approved.
export const notify = async (userId, { title, message, type = 'system', link }) => {
  try {
    return await Notification.create({ user: userId, title, message, type, link });
  } catch (err) {
    console.error('Notification create failed:', err.message);
    return null;
  }
};

export const notifyMany = async (userIds = [], payload) =>
  Promise.all(userIds.map((id) => notify(id, payload)));

// Fans a notification out to every admin account — used for events that
// need admin attention (a new supplier awaiting approval, a new contact
// form submission) rather than a specific known recipient.
export const notifyAdmins = async (payload) => {
  const admins = await User.find({ role: 'admin' }).select('_id');
  return notifyMany(admins.map((a) => a._id), payload);
};
