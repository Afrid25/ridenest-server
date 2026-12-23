import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema(
  {
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    // ownerId vehicle theke copy kora, tai owner er request list e join lage na.
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    // Booking er shomoyer title/dam save rakhi, pore vehicle badlale purono booking badlay na.
    vehicleSnapshot: {
      title: { type: String, required: true },
      image: { type: String },
      pricePerDay: { type: Number, required: true },
    },
    rentalMode: { type: String, enum: ['self_drive', 'with_driver'], required: true },
    // 'YYYY-MM-DD' string, jate time zone e din na soray.
    startDate: { type: String, required: true },
    endDate: { type: String, required: true },
    totalDays: { type: Number, required: true, min: 1, max: 30 },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'approved', 'completed', 'rejected', 'cancelled', 'expired'],
      default: 'pending',
    },
    paymentStatus: {
      type: String,
      enum: ['unpaid', 'paid', 'refund_due', 'refunded'],
      default: 'unpaid',
    },
    holdExpiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

bookingSchema.index({ customerId: 1, createdAt: -1 });
bookingSchema.index({ ownerId: 1, status: 1 });

export const Booking = mongoose.model('Booking', bookingSchema);
