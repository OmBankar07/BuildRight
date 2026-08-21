import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, unique: true, lowercase: true },
    description: { type: String, required: true },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    brand: { type: String, trim: true },
    price: { type: Number, required: true, min: 0 },
    unit: { type: String, default: 'unit' }, // bag, kg, sqft, litre, piece...
    stock: { type: Number, default: 0, min: 0 },
    images: [{ type: String }],
    specifications: { type: Map, of: String },
    status: { type: String, enum: ['active', 'inactive', 'out_of_stock'], default: 'active' },
    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', brand: 'text' });

export default mongoose.model('Product', productSchema);
