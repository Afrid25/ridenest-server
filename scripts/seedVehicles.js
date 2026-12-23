import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { User } from '../src/models/User.js';
import { Vehicle } from '../src/models/Vehicle.js';
import { vehicles } from './data/vehicles.js';

const email = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
const password = process.env.SEED_OWNER_PASSWORD;

async function getOrCreateOwner() {
  const existing = await User.findOne({ email });
  if (existing) {
    if (existing.role !== 'owner') throw new Error(`${email} exists but is not an owner`);
    return existing;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  return User.create({ name: 'Demo Owner', email, passwordHash, role: 'owner' });
}

async function seedVehicles() {
  if (!email || !password) {
    throw new Error('Set SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD in .env');
  }
  if (password.length < 8 || password.length > 64) {
    throw new Error('SEED_OWNER_PASSWORD must be 8 to 64 characters');
  }

  await connectDB();
  const owner = await getOrCreateOwner();

  // Title diye check kori, tai script duibar chalale duplicate gari hoy na.
  let created = 0;
  for (const mock of vehicles) {
    // mock er "_id: v01" ar "ownerId: owner-1" fake, tai fele diye asol ownerId boshai.
    const { _id, ownerId, ...data } = mock;
    const exists = await Vehicle.exists({ ownerId: owner._id, title: data.title });
    if (exists) continue;
    await Vehicle.create({ ...data, ownerId: owner._id });
    created += 1;
  }
  console.log(`Demo owner: ${email}`);
  console.log(`Vehicles created: ${created}, already there: ${vehicles.length - created}`);
}

try {
  await seedVehicles();
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
