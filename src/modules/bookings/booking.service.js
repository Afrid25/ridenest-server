import mongoose from 'mongoose';
import { BookedDay } from '../../models/BookedDay.js';
import { Booking } from '../../models/Booking.js';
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
