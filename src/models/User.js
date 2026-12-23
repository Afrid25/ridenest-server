import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 60 },
    email: { type: String, required: true, trim: true, lowercase: true },
    // select: false -> normal query hash return kore na, login e alada kore chai.
    passwordHash: { type: String, select: false },
    // Google account e passwordHash thake na, password account e googleId thake na.
    googleId: { type: String },
    avatarUrl: { type: String },
    role: { type: String, enum: ['customer', 'owner', 'admin'], default: 'customer' },
    status: { type: String, enum: ['active', 'blocked'], default: 'active' },
  },
  { timestamps: true }
);

// Duplicate email atkanor asol guard hocche ei unique index, age check kore save na.
userSchema.index({ email: 1 }, { unique: true });
// sparse: googleId nei emon user der index e dhori na.
userSchema.index({ googleId: 1 }, { unique: true, sparse: true });

export const User = mongoose.model('User', userSchema);
