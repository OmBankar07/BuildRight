import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from './User.model.js';

// rememberMe extends the token life from the default (short) session to 30 days
export const generateToken = (userId, rememberMe = false) =>
  jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: rememberMe ? '30d' : process.env.JWT_EXPIRES_IN || '7d',
  });

export const createUser = async ({ name, email, phone, password, role, companyName, adminCode }) => {
  // lowercase:true on the schema only normalizes on save, not on query
  // filters -- without normalizing here too, logging in with different
  // capitalization than you registered with would never find the account.
  const existing = await User.findOne({ email: email?.toLowerCase().trim() });
  if (existing) {
    const err = new Error('An account with this email already exists');
    err.statusCode = 409;
    throw err;
  }

  if (role === 'admin') {
    const codeConfigured = process.env.ADMIN_INVITE_CODE;
    if (!codeConfigured || adminCode !== codeConfigured) {
      const err = new Error('Invalid admin invite code');
      err.statusCode = 403;
      throw err;
    }
  }

  const user = await User.create({
    name,
    email,
    phone,
    password,
    role: role || 'customer',
    ...(role === 'supplier' ? { supplierProfile: { companyName } } : {}),
  });

  return user;
};

export const authenticateUser = async (email, password) => {
  const user = await User.findOne({ email: email?.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    const err = new Error('Invalid email or password');
    err.statusCode = 401;
    throw err;
  }
  if (user.status === 'blocked') {
    const err = new Error('Your account has been blocked. Please contact support.');
    err.statusCode = 403;
    throw err;
  }
  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });
  return user;
};

export const createPasswordResetToken = async (email) => {
  const user = await User.findOne({ email: email?.toLowerCase().trim() });
  if (!user) return null; // don't leak account existence

  const rawToken = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = crypto.createHash('sha256').update(rawToken).digest('hex');
  user.resetPasswordExpires = Date.now() + 30 * 60 * 1000; // 30 min
  await user.save({ validateBeforeSave: false });

  return rawToken;
};

export const resetPassword = async (rawToken, newPassword) => {
  const hashed = crypto.createHash('sha256').update(rawToken).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  });
  if (!user) {
    const err = new Error('Reset link is invalid or has expired');
    err.statusCode = 400;
    throw err;
  }
  user.password = newPassword;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  return user;
};
