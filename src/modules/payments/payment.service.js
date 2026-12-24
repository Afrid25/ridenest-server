import crypto from 'node:crypto';
import { env } from '../../config/env.js';
import { Booking } from '../../models/Booking.js';
import { Payment } from '../../models/Payment.js';
import { AppError } from '../../utils/AppError.js';
import { createCheckoutSession } from './stripe.js';

// "RN" + somoy + random, mot 22 character.
function makeTranId() {
  return `RN${Date.now()}${crypto.randomBytes(4).toString('hex')}`;
}

export async function startPayment(user, bookingId) {
  // Customer er nijer booking hote hobe, onno jonerta 404.
  const booking = await Booking.findOne({ _id: bookingId, customerId: user._id });
  if (!booking) throw new AppError(404, 'Booking not found');
  if (booking.status !== 'pending' || booking.holdExpiresAt < new Date()) {
    throw new AppError(409, 'This booking can no longer be paid');
  }

  // Taka booking.total theke, browser theke kono amount nei na.
  const payment = await Payment.create({
    bookingId: booking._id,
    customerId: user._id,
    tranId: makeTranId(),
    amount: booking.total,
  });

  const bookingPage = `${env.clientUrl}/dashboard/customer/bookings/${booking._id}`;
  try {
    const session = await createCheckoutSession({
      tranId: payment.tranId,
      amount: payment.amount,
      title: booking.vehicleSnapshot.title,
      email: user.email,
      // {CHECKOUT_SESSION_ID} ta Stripe nije boshiye dey.
      successUrl: `${bookingPage}?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${bookingPage}?payment=cancelled`,
    });
    await Payment.updateOne({ _id: payment._id }, { $set: { stripeSessionId: session.id } });
    return { gatewayUrl: session.url };
  } catch (error) {
    // Session hoy ni, tai ei payment ar kaj korbe na.
    await Payment.updateOne({ _id: payment._id, status: 'initiated' }, { $set: { status: 'failed' } });
    throw error;
  }
}
