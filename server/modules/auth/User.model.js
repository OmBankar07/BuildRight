import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const supplierProfileSchema = new mongoose.Schema(
  {
    companyName: { type: String, trim: true },
    gstNumber: { type: String, trim: true },
    approved: { type: Boolean, default: false }, // admin must approve before listing products
    rating: { type: Number, default: 0 },
    totalSales: { type: Number, default: 0 },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    phone: { type: String, required: [true, 'Phone number is required'], trim: true },
    password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
    role: { type: String, enum: ['customer', 'supplier', 'admin'], default: 'customer' },
    status: { type: String, enum: ['active', 'blocked', 'pending'], default: 'active' },
    avatar: { type: String, default: '' },
    address: {
      line1: String,
      city: String,
      state: String,
      pincode: String,
    },
    supplierProfile: supplierProfileSchema,
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    preferences: {
      emailNotifications: { type: Boolean, default: true },
      reviewVisibility: { type: String, enum: ['public', 'private'], default: 'private' },
    },
    resetPasswordToken: String,
    resetPasswordExpires: Date,
    lastLogin: Date,
  },
  { timestamps: true }
);

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Supplier accounts start pending admin approval
userSchema.pre('save', function (next) {
  if (this.isNew && this.role === 'supplier') {
    this.status = 'pending';
    this.supplierProfile = this.supplierProfile || {};
    this.supplierProfile.approved = false;
  }
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toSafeObject = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.resetPasswordToken;
  delete obj.resetPasswordExpires;
  return obj;
};

export default mongoose.model('User', userSchema);
