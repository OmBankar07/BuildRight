import { asyncHandler } from '../../middleware/errorHandler.js';
import * as authService from './auth.service.js';
import { logActivity } from '../../services/auditLog.service.js';
import { notifyAdmins } from '../notification/notification.service.js';

// @route POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  const user = await authService.createUser(req.body);
  const token = authService.generateToken(user._id, req.body.rememberMe);
  await logActivity({ actor: user, action: `register.${user.role}`, targetType: 'User', targetId: user._id, ip: req.ip });
  if (user.role === 'supplier') {
    await notifyAdmins({
      title: 'New Supplier Awaiting Approval',
      message: `${user.name} (${user.supplierProfile?.companyName || user.email}) just registered as a supplier.`,
      type: 'approval',
      link: '/admin/suppliers',
    });
  }
  res.status(201).json({
    message:
      user.role === 'supplier'
        ? 'Account created. Your supplier profile is pending admin approval.'
        : 'Account created successfully',
    token,
    user: user.toSafeObject(),
  });
});

// @route POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;
  const user = await authService.authenticateUser(email, password);
  const token = authService.generateToken(user._id, rememberMe);
  await logActivity({ actor: user, action: 'login', targetType: 'User', targetId: user._id, ip: req.ip });
  res.json({ message: 'Login successful', token, user: user.toSafeObject() });
});

// @route GET /api/auth/me  (used for auto-login / session restore)
export const getMe = asyncHandler(async (req, res) => {
  res.json({ user: req.user.toSafeObject() });
});

// @route POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const rawToken = await authService.createPasswordResetToken(email);

  // In production: email the reset link via nodemailer/services/emailService.js
  // e.g. `${process.env.CLIENT_URL}/reset-password?token=${rawToken}`
  if (rawToken && process.env.NODE_ENV !== 'production') {
    console.log(`Password reset token for ${email}: ${rawToken}`);
  }

  res.json({ message: 'If an account exists for this email, a reset link has been sent.' });
});

// @route POST /api/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  await authService.resetPassword(token, password);
  res.json({ message: 'Password has been reset successfully. Please sign in.' });
});

// @route POST /api/auth/logout (stateless JWT — client just discards the token; endpoint kept for symmetry/future blacklist)
export const logout = asyncHandler(async (req, res) => {
  res.json({ message: 'Logged out successfully' });
});
