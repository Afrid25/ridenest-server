import { Booking } from '../../models/Booking.js';
import { Payment } from '../../models/Payment.js';
import { User } from '../../models/User.js';
import { Vehicle } from '../../models/Vehicle.js';
import { todayInDhaka } from '../../utils/dates.js';
import { expireOldBookings } from '../bookings/booking.service.js';

const MONTHS_SHOWN = 6;

// Kono document na thakle aggregate khali array dey, tai ?? 0 diye NaN/undefined atkai.
// aggregate string ke ObjectId banay na, tai caller ke ObjectId-i dite hobe (req.user._id).
async function sumOf(Model, match, field) {
  const [result] = await Model.aggregate([
    { $match: match },
    { $group: { _id: null, sum: { $sum: `$${field}` } } },
  ]);
  return result?.sum ?? 0;
}

async function customerStats(userId) {
  const today = todayInDhaka();
  const [totalBookings, upcoming, completed, totalSpent, recent] = await Promise.all([
    Booking.countDocuments({ customerId: userId }),
    // Upcoming = taka deya (paid/approved) ar shesh din ajke ba pore.
    Booking.countDocuments({ customerId: userId, status: { $in: ['paid', 'approved'] }, endDate: { $gte: today } }),
    Booking.countDocuments({ customerId: userId, status: 'completed' }),
    sumOf(Booking, { customerId: userId, paymentStatus: 'paid' }, 'total'),
    Booking.find({ customerId: userId }).sort({ createdAt: -1, _id: -1 }).limit(5).lean(),
  ]);
  return { totalBookings, upcoming, completed, totalSpent, recent };
}

async function ownerStats(userId) {
  const [vehicles, awaitingApproval, active, earnings, statusCounts] = await Promise.all([
    Vehicle.countDocuments({ ownerId: userId }),
    Booking.countDocuments({ ownerId: userId, status: 'paid' }),
    Booking.countDocuments({ ownerId: userId, status: 'approved' }),
    sumOf(Booking, { ownerId: userId, status: { $in: ['approved', 'completed'] } }, 'total'),
    Booking.aggregate([
      { $match: { ownerId: userId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const byStatus = statusCounts.map(({ _id, count }) => ({ status: _id, count }));
  return { vehicles, awaitingApproval, active, earnings, byStatus };
}

// Ajker mash theke pichone 6 ta mash, "YYYY-MM" format e, purono thekey notun.
function lastMonthKeys() {
  const [year, month] = todayInDhaka().split('-').map(Number);
  const keys = [];
  for (let back = MONTHS_SHOWN - 1; back >= 0; back--) {
    const date = new Date(Date.UTC(year, month - 1 - back, 1));
    keys.push(date.toISOString().slice(0, 7));
  }
  return keys;
}

async function monthlyRevenue() {
  const keys = lastMonthKeys();
  // Dhaka UTC+6, DST nei, tai prothom mash er 1 tarikh 00:00 Dhaka = ei offset.
  const since = new Date(`${keys[0]}-01T00:00:00+06:00`);
  const rows = await Payment.aggregate([
    { $match: { status: 'paid', paidAt: { $gte: since } } },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m', date: '$paidAt', timezone: 'Asia/Dhaka' } },
        revenue: { $sum: '$amount' },
      },
    },
  ]);
  const byMonth = new Map(rows.map((row) => [row._id, row.revenue]));
  // Taka na ashle o mash ta chart e thake, 0 hishebe.
  return keys.map((month) => ({ month, revenue: byMonth.get(month) ?? 0 }));
}

async function adminStats() {
  const [users, vehicles, bookings, revenue, refundsDue, monthly] = await Promise.all([
    User.countDocuments(),
    Vehicle.countDocuments(),
    Booking.countDocuments(),
    // Revenue = shudhu paid payment, refund hoye gele ta bad.
    sumOf(Payment, { status: 'paid' }, 'amount'),
    Payment.countDocuments({ status: 'refund_due' }),
    monthlyRevenue(),
  ]);
  return { users, vehicles, bookings, revenue, refundsDue, monthlyRevenue: monthly };
}

const statsByRole = { customer: customerStats, owner: ownerStats, admin: adminStats };

// Role ta req.user theke ashe, client kono role chaite pare na.
export async function getStats(user) {
  await expireOldBookings();
  return statsByRole[user.role](user._id);
}
