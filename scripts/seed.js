import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';

// Admin ke keu register korte pare na, tai prothom admin ei script banay.
const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_ADMIN_PASSWORD;

async function seedAdmin() {
  if (!email || !password) {
    throw new Error('Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in .env');
  }
  if (password.length < 8 || password.length > 64) {
    throw new Error('SEED_ADMIN_PASSWORD must be 8 to 64 characters');
  }

  await connectDB();

  // Duibar chalale duplicate admin hobe na, ager ta thakle kichu kori na.
  const existing = await User.findOne({ email });
  if (existing) {
    console.log(`User already exists with role "${existing.role}". Nothing changed.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ name: 'Admin', email, passwordHash, role: 'admin' });
  // Password kokhono print kori na.
  console.log(`Admin created: ${email}`);
}

try {
  await seedAdmin();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
