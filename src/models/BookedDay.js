import mongoose from 'mongoose';

// Prottek gari er prottek din er jonno ekta record. Eta-i double booking atkay.
const bookedDaySchema = new mongoose.Schema(
  {
    vehicleId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vehicle', required: true },
    date: { type: String, required: true },
    bookingId: { type: mongoose.Schema.Types.ObjectId, ref: 'Booking', required: true },
    // Taka dewar age ache, dewar por field ta muche fela hoy tai TTL ar ta delete kore na.
    expiresAt: { type: Date },
  },
  { timestamps: true }
);

// Same gari + same din duibar insert hole database nijei error dey.
bookedDaySchema.index({ vehicleId: 1, date: 1 }, { unique: true });
// MongoDB nijei expiresAt por hold gulo muche dey (proti ~1 minute e check kore).
bookedDaySchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
bookedDaySchema.index({ bookingId: 1 });

export const BookedDay = mongoose.model('BookedDay', bookedDaySchema);
