import mongoose from 'mongoose';

// Ekta booking e ekadhik payment attempt hote pare, tai alada collection.
// Card number kokhono save kori na, SSLCommerz nijer page e ney.
const paymentSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tranId: { type: String, required: true, maxlength: 30 },
    valId: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'BDT' },
    method: { type: String },
    status: {
      type: String,
      enum: ['initiated', 'paid', 'failed', 'cancelled', 'refund_due', 'refunded'],
      default: 'initiated',
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

// Gateway callback e tranId diye payment khuje ber kori, tai unique.
paymentSchema.index({ tranId: 1 }, { unique: true });
paymentSchema.index({ bookingId: 1 });

export const Payment = mongoose.model('Payment', paymentSchema);
