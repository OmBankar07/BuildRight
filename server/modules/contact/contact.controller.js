import { asyncHandler } from '../../middleware/errorHandler.js';
import ContactMessage from '../../models/ContactMessage.model.js';
import { notifyAdmins } from '../notification/notification.service.js';

// @route POST /api/contact
export const submitContactMessage = asyncHandler(async (req, res) => {
  const { name, email, phone, subject, message } = req.body;
  if (!name || !email || !message) {
    return res.status(400).json({ message: 'Name, email and message are required' });
  }
  const contactMessage = await ContactMessage.create({ name, email, phone, subject, message });
  await notifyAdmins({
    title: 'New Contact Message',
    message: `${name} sent a message${subject ? `: "${subject}"` : ''}`,
    type: 'system',
    link: '/admin/messages',
  });
  res.status(201).json({ message: "Message received! We'll get back to you shortly.", id: contactMessage._id });
});
