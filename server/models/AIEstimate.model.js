import mongoose from 'mongoose';

const aiEstimateSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    projectType: { type: String, enum: ['residential', 'commercial', 'industrial'] },
    area: Number,
    floors: Number,
    quality: { type: String, enum: ['standard', 'premium', 'luxury'] },
    budget: Number,
    materials: [
      {
        name: String,
        qty: String,
        cost: Number,
      },
    ],
    totalCost: Number,
  },
  { timestamps: true }
);

export default mongoose.model('AIEstimate', aiEstimateSchema);
