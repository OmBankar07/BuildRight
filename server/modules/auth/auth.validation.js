import { body, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
  }
  next();
};

export const registerRules = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('A valid email is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role').optional().isIn(['customer', 'supplier', 'admin']).withMessage('Invalid role'),
  body('companyName').if(body('role').equals('supplier')).notEmpty().withMessage('Company name is required for suppliers'),
  // Admin self-registration is gated behind an invite code (set via ADMIN_INVITE_CODE)
  // so the public "Admin Register" form can't be used to mint arbitrary admin accounts.
  body('adminCode').if(body('role').equals('admin')).notEmpty().withMessage('Admin invite code is required'),
];

export const loginRules = [
  body('email').isEmail().withMessage('A valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const forgotPasswordRules = [body('email').isEmail().withMessage('A valid email is required')];

export const resetPasswordRules = [
  body('token').notEmpty().withMessage('Reset token is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
];
