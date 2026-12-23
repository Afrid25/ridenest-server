import mongoose from 'mongoose';

const vehicleSchema = new mongoose.Schema(
  {
    // Body theke na, req.user theke boshai (service e).
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    category: { type: String, enum: ['car', 'bike'], required: true },
    title: { type: String, required: true, trim: true },
    brand: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    description: { type: String, trim: true, maxlength: 1000, default: '' },
    year: { type: Number, required: true },
    images: { type: [String], required: true },
    pricePerDay: { type: Number, required: true, min: 100, max: 15000 },
    rentalModes: { type: [String], enum: ['self_drive', 'with_driver'], required: true },
    status: { type: String, enum: ['published', 'hidden'], default: 'published' },
  },
  { timestamps: true }
);

// Listing filter, price sort, latest sort ar owner er list er jonno (docs/database/INDEXES.md).
vehicleSchema.index({ status: 1, category: 1, pricePerDay: 1 });
vehicleSchema.index({ status: 1, createdAt: -1 });
vehicleSchema.index({ ownerId: 1 });

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
