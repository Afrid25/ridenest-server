import mongoose from 'mongoose';
import { Booking } from '../../models/Booking.js';
import { User } from '../../models/User.js';
import { Vehicle } from '../../models/Vehicle.js';
import { AppError } from '../../utils/AppError.js';
import { escapeRegex } from '../../utils/escapeRegex.js';
import { toPublicUser } from '../auth/auth.service.js';

function pageMeta(page, limit, total) {
  return { page, limit, total, totalPages: Math.ceil(total / limit) };
}

export async function listUsers({ search, role, status, page, limit }) {
  const filter = {};
  if (role) filter.role = role;
  if (status) filter.status = status;
  if (search) {
    const match = { $regex: escapeRegex(search), $options: 'i' };
    filter.$or = [{ name: match }, { email: match }];
  }

  const [users, total] = await Promise.all([
    User.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit),
    User.countDocuments(filter),
  ]);
  return { items: users.map(toPublicUser), meta: pageMeta(page, limit, total) };
}

// Nijer role bodlale last admin lock hoye jete pare, tai admin nijeke chuite pare na.
function assertNotSelf(adminId, user) {
  if (user._id.equals(adminId)) throw new AppError(409, 'You cannot change your own account');
}

export async function changeRole(adminId, id, role) {
  const user = await User.findById(id);
  if (!user) throw new AppError(404, 'User not found');
  assertNotSelf(adminId, user);

  // Owner er gari thakle role bodlale gari gulo malikhin hoye jay.
  if (user.role === 'owner' && role !== 'owner') {
    const vehicleCount = await Vehicle.countDocuments({ ownerId: user._id });
    if (vehicleCount > 0) throw new AppError(409, 'This owner still has vehicles');
  }

  user.role = role;
  await user.save();
  return toPublicUser(user);
}

// Block ar owner er gari hide ek transaction e, tai ekta hole arekta na hoye thake na.
export async function changeStatus(adminId, id, status) {
  let user;
  await mongoose.connection.transaction(async (session) => {
    user = await User.findById(id).session(session);
    if (!user) throw new AppError(404, 'User not found');
    assertNotSelf(adminId, user);

    user.status = status;
    await user.save({ session });

    // Unblock e gari gulo hidden-i thake, owner nijei abar publish kore.
    if (status === 'blocked') {
      await Vehicle.updateMany(
        { ownerId: user._id, status: 'published' },
        { $set: { status: 'hidden' } },
        { session }
      );
    }
  });
  return toPublicUser(user);
}

