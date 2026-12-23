import { BookedDay } from '../../models/BookedDay.js';
import { Booking } from '../../models/Booking.js';
import { Vehicle } from '../../models/Vehicle.js';
import { AppError } from '../../utils/AppError.js';
import { todayInDhaka } from '../../utils/dates.js';

// User sort er field nije dite parbe na, shudhu ei fixed list theke.
// _id second sort: dam same hole o page bodlale ek item repeat hoy na.
const SORTS = {
  latest: { createdAt: -1, _id: -1 },
  price_asc: { pricePerDay: 1, _id: 1 },
  price_desc: { pricePerDay: -1, _id: -1 },
};

const ACTIVE_BOOKING_STATUSES = ['paid', 'approved'];

// Search e "(" ba ".*" thakle regex bhenge jay, tai special character gulo escape kori.
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildListFilter({ search, category, minPrice, maxPrice }) {
  const filter = { status: 'published' };
  if (category) filter.category = category;

  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.pricePerDay = {};
    if (minPrice !== undefined) filter.pricePerDay.$gte = minPrice;
    if (maxPrice !== undefined) filter.pricePerDay.$lte = maxPrice;
  }

  if (search) {
    const match = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ title: match }, { brand: match }, { location: match }];
  }
  return filter;
}

export async function listVehicles(query) {
  const { sort, page, limit } = query;
  const filter = buildListFilter(query);

  // Dutu query ek shathe chalai, tai ekta onnotar jonno opekkha kore na.
  const [items, total] = await Promise.all([
    Vehicle.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Vehicle.countDocuments(filter),
  ]);

  return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export function listOwnerVehicles(ownerId) {
  return Vehicle.find({ ownerId }).sort(SORTS.latest).lean();
}

// Hidden gari public e 404, jate keu id jene niye dekhte na pare.
export async function getPublishedVehicle(id) {
  const vehicle = await Vehicle.findOne({ _id: id, status: 'published' })
    .populate('ownerId', 'name avatarUrl') // email ba onno kichu na
    .lean();
  if (!vehicle) throw new AppError(404, 'Vehicle not found');

  const { ownerId: owner, ...rest } = vehicle;
  return { ...rest, ownerId: owner._id, owner: { name: owner.name, avatarUrl: owner.avatarUrl } };
}

export async function getBookedDays(vehicleId) {
  const vehicle = await Vehicle.exists({ _id: vehicleId, status: 'published' });
  if (!vehicle) throw new AppError(404, 'Vehicle not found');

  // expiresAt nai mane taka deya (permanent), expiresAt future e mane ekhono hold e ache.
  const days = await BookedDay.find({
    vehicleId,
    date: { $gte: todayInDhaka() },
    $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }],
  })
    .sort({ date: 1 })
    .select('date')
    .lean();

  return days.map((day) => day.date);
}

export function createVehicle(ownerId, data) {
  // ownerId shobsomoy login kora user er, body te ja-i thakuk.
  return Vehicle.create({ ...data, ownerId });
}

export async function updateVehicle(ownerId, id, changes) {
  // Owner ke query te rakhi: onner gari hole 404, check bhule jawar upay nai.
  const saved = await Vehicle.findOne({ _id: id, ownerId }).lean();
  if (!saved) throw new AppError(404, 'Vehicle not found');

  // Category badlano jay na, tai saved category'r shathe milai.
  const modes = changes.rentalModes ?? saved.rentalModes;
  if (saved.category === 'bike' && modes.includes('with_driver')) {
    throw new AppError(400, 'A bike cannot be rented with a driver');
  }

  const vehicle = await Vehicle.findOneAndUpdate(
    { _id: id, ownerId },
    { $set: changes },
    { returnDocument: 'after', runValidators: true }
  );
  if (!vehicle) throw new AppError(404, 'Vehicle not found');
  return vehicle;
}

// Pending booking ta tokhoni "active" jokhon tar 30 minute hold ekhono sesh hoy ni.
async function hasActiveBookings(vehicleId) {
  const booking = await Booking.exists({
    vehicleId,
    $or: [
      { status: { $in: ACTIVE_BOOKING_STATUSES } },
      { status: 'pending', holdExpiresAt: { $gt: new Date() } },
    ],
  });
  return Boolean(booking);
}

export async function deleteVehicle(ownerId, id) {
  const vehicle = await Vehicle.findOne({ _id: id, ownerId });
  if (!vehicle) throw new AppError(404, 'Vehicle not found');

  if (await hasActiveBookings(vehicle._id)) {
    throw new AppError(409, 'This vehicle has active bookings. Hide it instead');
  }

  await vehicle.deleteOne();
  // Purono hold/lock porey thakle gari na thaka sotteo din gulo "booked" dekhabe, tai muchi.
  await BookedDay.deleteMany({ vehicleId: vehicle._id });
}
