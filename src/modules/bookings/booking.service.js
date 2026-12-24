import mongoose from 'mongoose';
import { BookedDay } from '../../models/BookedDay.js';
import { Booking } from '../../models/Booking.js';
import { Payment } from '../../models/Payment.js';
import { Vehicle } from '../../models/Vehicle.js';
import { AppError } from '../../utils/AppError.js';
import { countDays, listDays, todayInDhaka } from '../../utils/dates.js';

const HOLD_MS = 30 * 60 * 1000;
// Owner ke shudhu dhoroner booking dekhai jeta te kaj ache (taka dewa hoyeche).
const HIDDEN_FROM_OWNER = ['pending', 'expired'];

// Background job nei, tai list/detail porar age purono unpaid booking gulo "expired" kore nei.
export function expireOldBookings() {
  return Booking.updateMany(
    { status: 'pending', holdExpiresAt: { $lt: new Date() } },
    { $set: { status: 'expired' } }
  );
}

// 11000 = unique index e atkeche, mane onno keu ei din gulo age niye nise.
function throwIfDuplicate(error) {
  if (error.code === 11000) throw new AppError(409, 'These dates were just booked');
  throw error;
}

async function assertExists(filter) {
  if (!(await Booking.exists(filter))) throw new AppError(404, 'Booking not found');
}

// Purono hold er lock TTL e muchte ekto deri hoy, tai nijei muche nei, nahole fake 409 pabo.
function deleteStaleHolds(vehicleId, days, session) {
  return BookedDay.deleteMany(
    { vehicleId, date: { $in: days }, expiresAt: { $lt: new Date() } },
    { session }
  );
}

function dayLocks(vehicleId, days, bookingId, expiresAt) {
  return days.map((date) => ({ vehicleId, date, bookingId, expiresAt }));
}

// total server e hishab hoy, browser er pathano kono dam kokhono nei na.
function priceFor(startDate, endDate, pricePerDay) {
  const totalDays = countDays(startDate, endDate);
  return { totalDays, total: totalDays * pricePerDay };
}

export async function createBooking(customerId, input) {
  const vehicle = await Vehicle.findOne({ _id: input.vehicleId, status: 'published' });
  if (!vehicle) throw new AppError(404, 'Vehicle not available');
  if (!vehicle.rentalModes.includes(input.rentalMode)) {
    throw new AppError(400, 'This vehicle is not offered in that rental mode');
  }

  const { startDate, endDate, rentalMode } = input;
  const days = listDays(startDate, endDate);
  const holdExpiresAt = new Date(Date.now() + HOLD_MS);
  let booking;

  try {
    // Transaction: tin dine'r ekta din taken hole booking ar baki din gulo-o roll back hoy.
    await mongoose.connection.transaction(async (session) => {
      await deleteStaleHolds(vehicle._id, days, session);
      [booking] = await Booking.create(
        [
          {
            vehicleId: vehicle._id,
            ownerId: vehicle.ownerId,
            customerId,
            vehicleSnapshot: {
              title: vehicle.title,
              image: vehicle.images[0],
              pricePerDay: vehicle.pricePerDay,
            },
            rentalMode,
            startDate,
            endDate,
            ...priceFor(startDate, endDate, vehicle.pricePerDay),
            holdExpiresAt,
          },
        ],
        { session }
      );
      // Ekhanei unique index kaj kore: check ar save ek-i dhape, majhkhane gap nei.
      await BookedDay.insertMany(dayLocks(vehicle._id, days, booking._id, holdExpiresAt), { session });
    });
  } catch (error) {
    throwIfDuplicate(error);
  }
  return booking;
}

// Edit: purono din gulo muche notun gulo boshai, sob ek transaction e. Fail hole purono din thake.
export async function editBooking(customerId, id, { startDate, endDate }) {
  await expireOldBookings();
  const current = await Booking.findOne({ _id: id, customerId });
  if (!current) throw new AppError(404, 'Booking not found');

  const days = listDays(startDate, endDate);
  const changes = {
    startDate,
    endDate,
    ...priceFor(startDate, endDate, current.vehicleSnapshot.pricePerDay),
  };
  let updated;

  try {
    await mongoose.connection.transaction(async (session) => {
      updated = await Booking.findOneAndUpdate(
        { _id: id, customerId, status: 'pending', holdExpiresAt: { $gt: new Date() } },
        { $set: changes },
        { session, returnDocument: 'after' }
      );
      if (!updated) throw new AppError(409, 'This booking can no longer be edited');

      await BookedDay.deleteMany({ bookingId: id }, { session });
      await deleteStaleHolds(updated.vehicleId, days, session);
      // Same expiry rakhi, tai edit kore hold er shomoy barano jay na.
      await BookedDay.insertMany(
        dayLocks(updated.vehicleId, days, id, updated.holdExpiresAt),
        { session }
      );
    });
  } catch (error) {
    throwIfDuplicate(error);
  }
  return updated;
}

// Cancel (customer) ar reject (owner) ek-i kaj kore: status badlay, din gulo chhere dey.
async function closeBooking(match, allowedStatuses, newStatus, message) {
  let updated;
  await mongoose.connection.transaction(async (session) => {
    const current = await Booking.findOne(match).session(session);
    if (!current) throw new AppError(404, 'Booking not found');
    if (!allowedStatuses.includes(current.status)) throw new AppError(409, message);

    const changes = { status: newStatus };
    if (current.status === 'paid') changes.paymentStatus = 'refund_due';

    // Status query te thake, tai same shomoy onno kaj hole shudhu ekta update match kore.
    updated = await Booking.findOneAndUpdate(
      { ...match, status: current.status },
      { $set: changes },
      { session, returnDocument: 'after' }
    );
    if (!updated) throw new AppError(409, message);

    await BookedDay.deleteMany({ bookingId: current._id }, { session });
    // Booking ar payment record duto-i refund_due hobe, ek transaction e.
    if (current.status === 'paid') {
      await Payment.updateOne({ bookingId: current._id, status: 'paid' }, { $set: { status: 'refund_due' } }, { session });
    }
  });
  return updated;
}

export async function cancelBooking(customerId, id) {
  await expireOldBookings();
  return closeBooking(
    { _id: id, customerId },
    ['pending', 'paid'],
    'cancelled',
    'Only a pending or paid booking can be cancelled'
  );
}

// Approve ar complete: expected status query te, tai ekta jinis duibar ghote na.
async function updateIfStatus(base, expected, changes, message) {
  await assertExists(base);
  const updated = await Booking.findOneAndUpdate(
    { ...base, ...expected },
    { $set: changes },
    { returnDocument: 'after' }
  );
  if (!updated) throw new AppError(409, message);
  return updated;
}

export function decideBooking(ownerId, id, decision) {
  if (decision === 'rejected') {
    return closeBooking({ _id: id, ownerId }, ['paid'], 'rejected', 'Only a paid booking can be rejected');
  }
  return updateIfStatus(
    { _id: id, ownerId },
    { status: 'paid' },
    { status: 'approved' },
    'Only a paid booking can be approved'
  );
}

export function completeBooking(ownerId, id) {
  return updateIfStatus(
    { _id: id, ownerId },
    { status: 'approved', endDate: { $lte: todayInDhaka() } },
    { status: 'completed' },
    'Only an approved booking can be completed, from its end date'
  );
}

export async function deleteBooking(customerId, id) {
  await expireOldBookings();
  await assertExists({ _id: id, customerId });
  // Taka jora kono booking mucha jabe na, tai query te shorto gulo-i deya.
  const result = await Booking.deleteOne({
    _id: id,
    customerId,
    status: { $in: ['cancelled', 'expired'] },
    paymentStatus: 'unpaid',
  });
  if (result.deletedCount === 0) {
    throw new AppError(409, 'Only a cancelled or expired unpaid booking can be deleted');
  }
  await BookedDay.deleteMany({ bookingId: id });
}

// Customer er name/email list e dekhanor jonno (owner request ar detail page).
function showCustomer({ customerId, ...rest }) {
  return {
    ...rest,
    customerId: customerId._id,
    customer: { name: customerId.name, email: customerId.email },
  };
}

async function listPage(filter, { page, limit }, withCustomer) {
  await expireOldBookings();
  let find = Booking.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  if (withCustomer) find = find.populate('customerId', 'name email');

  const [items, total] = await Promise.all([find.lean(), Booking.countDocuments(filter)]);
  return {
    items: withCustomer ? items.map(showCustomer) : items,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
}

export function listMyBookings(customerId, query) {
  const filter = query.status ? { customerId, status: query.status } : { customerId };
  return listPage(filter, query, false);
}

export function listOwnerRequests(ownerId, query) {
  // Taka na dile owner er kichu korar nei, tai unpaid gulo bad.
  const filter = { ownerId, status: { $nin: HIDDEN_FROM_OWNER }, paymentStatus: { $ne: 'unpaid' } };
  if (query.status) filter.$and = [{ status: query.status }];
  return listPage(filter, query, true);
}

// Admin shob booking dekhe (shudhu porar jonno).
export function listAllBookings(query) {
  const filter = query.status ? { status: query.status } : {};
  return listPage(filter, query, true);
}

export async function getBooking(user, id) {
  await expireOldBookings();
  // Onner booking hole 404, jate keu id jene niye kichu bujhte na pare.
  const access = user.role === 'admin' ? {} : { $or: [{ customerId: user._id }, { ownerId: user._id }] };
  const booking = await Booking.findOne({ _id: id, ...access })
    .populate('customerId', 'name email')
    .lean();
  if (!booking) throw new AppError(404, 'Booking not found');
  return showCustomer(booking);
}
