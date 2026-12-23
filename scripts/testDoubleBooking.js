import mongoose from 'mongoose';
import { connectDB } from '../src/config/db.js';
import { env } from '../src/config/env.js';
import { BookedDay } from '../src/models/BookedDay.js';
import { Booking } from '../src/models/Booking.js';
import { User } from '../src/models/User.js';
import { Vehicle } from '../src/models/Vehicle.js';
import { addDays, listDays, todayInDhaka } from '../src/utils/dates.js';

// Server age theke chalu thakte hobe (npm run dev). Run: node scripts/testDoubleBooking.js [rounds]
const BASE_URL = `http://localhost:${env.port}/api`;
const ROUNDS = Number(process.argv[2]) || 10;
const PASSWORD = 'testpass123';
const prefix = `dbltest-${Date.now()}`;

async function call(method, path, body, cookie) {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie && { Cookie: cookie }) },
    body: body && JSON.stringify(body),
  });
  const json = await res.json();
  return { status: res.status, json, cookie: res.headers.getSetCookie()[0]?.split(';')[0] };
}

async function registerUser(label, role) {
  const email = `${prefix}-${label}@example.test`;
  const res = await call('POST', '/auth/register', { name: `Test ${label}`, email, password: PASSWORD, role });
  if (res.status !== 201) throw new Error(`Register ${label} failed: ${res.status}`);
  return { id: res.json.data.id, cookie: res.cookie };
}

async function makeVehicle(ownerId) {
  return Vehicle.create({
    ownerId,
    category: 'car',
    title: `${prefix} test car`,
    brand: 'Test',
    location: 'Dhaka',
    year: 2020,
    images: ['https://images.unsplash.com/photo-1?w=800'],
    pricePerDay: 1000,
    rentalModes: ['self_drive'],
  });
}

// Ek round: duijon customer ek-i shomoy, ek-i gari, ek-i din e book kore.
async function runRound(round, vehicle, customerA, customerB) {
  const startDate = addDays(todayInDhaka(), 10 + round * 5);
  const endDate = addDays(startDate, 2);
  const body = { vehicleId: vehicle._id.toString(), startDate, endDate, rentalMode: 'self_drive' };

  const results = await Promise.allSettled([
    call('POST', '/bookings', body, customerA.cookie),
    call('POST', '/bookings', body, customerB.cookie),
  ]);
  const statuses = results.map((r) => (r.status === 'fulfilled' ? r.value.status : 'network error'));

  const bookings = await Booking.countDocuments({ vehicleId: vehicle._id, startDate });
  const locks = await BookedDay.countDocuments({ vehicleId: vehicle._id, date: { $in: listDays(startDate, endDate) } });
  const pass =
    statuses.filter((s) => s === 201).length === 1 &&
    statuses.filter((s) => s === 409).length === 1 &&
    bookings === 1 &&
    locks === 3;
  console.log(`${pass ? 'PASS' : 'FAIL'} round ${round}: [${statuses}] bookings=${bookings} dayLocks=${locks}`);
  return pass;
}

// Nijer banano shob data muche dei, jate database e test er kichu na thake.
async function cleanup(vehicleId) {
  const users = await User.deleteMany({ email: { $regex: `^${prefix}` } });
  if (vehicleId) {
    await Booking.deleteMany({ vehicleId });
    await BookedDay.deleteMany({ vehicleId });
    await Vehicle.deleteOne({ _id: vehicleId });
  }
  console.log(`cleanup: deleted ${users.deletedCount} test users and the test vehicle`);
}

async function main() {
  await connectDB();
  let vehicleId;
  let passed = 0;
  try {
    const owner = await registerUser('owner', 'owner');
    const customerA = await registerUser('a', 'customer');
    const customerB = await registerUser('b', 'customer');
    const vehicle = await makeVehicle(owner.id);
    vehicleId = vehicle._id;

    for (let round = 1; round <= ROUNDS; round += 1) {
      if (await runRound(round, vehicle, customerA, customerB)) passed += 1;
    }
  } finally {
    await cleanup(vehicleId);
    await mongoose.disconnect();
  }
  console.log(`${passed}/${ROUNDS} rounds passed`);
  process.exitCode = passed === ROUNDS ? 0 : 1;
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
