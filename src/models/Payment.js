import mongoose from 'mongoose';

// Ekta booking e ekadhik payment attempt hote pare, tai alada collection.
// Card number kokhono save kori na, Stripe nijer page e ney.
const paymentSchema = new mongoose.Schema(
  {
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    tranId: { type: String, required: true, maxlength: 30 },
    // Stripe Checkout Session er id (cs_test_...). Confirm er shomoy ei diye payment khuji.
    stripeSessionId: { type: String },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'BDT' },
    status: {
      type: String,
      enum: ['initiated', 'paid', 'failed', 'cancelled', 'refund_due', 'refunded'],
      default: 'initiated',
    },
    paidAt: { type: Date },
  },
  { timestamps: true }
);

// tranId ar stripeSessionId duto-i unique. sparse, karon session toiri hobar age field ta thake na.
paymentSchema.index({ tranId: 1 }, { unique: true });
paymentSchema.index({ stripeSessionId: 1 }, { unique: true, sparse: true });
paymentSchema.index({ bookingId: 1 });

export const Payment = mongoose.model('Payment', paymentSchema);
