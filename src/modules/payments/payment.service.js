import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { env } from '../../config/env.js';
import { BookedDay } from '../../models/BookedDay.js';
import { Booking } from '../../models/Booking.js';
import { Payment } from '../../models/Payment.js';
import { AppError } from '../../utils/AppError.js';
import { createCheckoutSession, retrieveCheckoutSession, toPoisha } from './stripe.js';

// Ei status gulo final, tader pore ar kichu bodlay na.
const FINISHED = ['paid', 'refund_due', 'refunded'];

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

// Part 1: Stripe ke jiggesh kori. DB te kichu likhi na. Taka pawa gele true.
function isRealPayment(session, payment) {
  return (
    session.payment_status === 'paid' &&
    session.client_reference_id === payment.tranId &&
    session.currency === 'bdt' &&
    session.amount_total === toPoisha(payment.amount)
  );
}

// Booking confirm kora jabe kina. Kono ekta shorto na mille payment refund_due hobe.
function canConfirm(booking, payment) {
  if (!booking || booking.status !== 'pending') return false;
  // Edit kore dam bodle gele payment er amount ar mele na.
  if (booking.total !== payment.amount) return false;
  // TTL index ektu deri te muche, tai hold er somoy nijei dekhi.
  return booking.holdExpiresAt >= new Date();
}

// Taka eshe gese kintu booking confirm hobe na: payment ar (unpaid hole) booking refund_due.
async function markRefundDue(payment, booking, session) {
  await Payment.updateOne(
    { _id: payment._id, status: { $nin: FINISHED } },
    { $set: { status: 'refund_due' } },
    { session }
  );
  if (booking && booking.paymentStatus === 'unpaid') {
    await Booking.updateOne(
      { _id: booking._id, paymentStatus: 'unpaid' },
      { $set: { paymentStatus: 'refund_due' } },
      { session }
    );
  }
}

// Hold er din lock gulo hariye gele booking expired kore, baki lock muche dei.
async function expireBookingAfterLostLocks(booking, session) {
  await Booking.updateOne({ _id: booking._id, status: 'pending' }, { $set: { status: 'expired' } }, { session });
  await BookedDay.deleteMany({ bookingId: booking._id }, { session });
}

// Part 2: ek transaction e save. Duibar chalaleo ekbar-i kaj hoy.
async function savePayment(paymentId) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(async () => {
      const payment = await Payment.findById(paymentId).session(session);
      // Ek-i shomoy duto confirm ashle ekjon likhe, arekjon eikhane thame.
      if (FINISHED.includes(payment.status)) return payment.status;

      const booking = await Booking.findById(payment.bookingId).session(session);
      let confirmed = canConfirm(booking, payment);

      if (confirmed) {
        // Taka dewa hoyeche, tai TTL ar lock muchbe na.
        const locks = await BookedDay.updateMany({ bookingId: booking._id }, { $unset: { expiresAt: 1 } }, { session });
        if (locks.matchedCount !== booking.totalDays) {
          await expireBookingAfterLostLocks(booking, session);
          confirmed = false;
        } else {
          // status query te thake, tai ek-i shomoy duto payment hole ekta-i jitbe.
          const claimed = await Booking.findOneAndUpdate(
            { _id: booking._id, status: 'pending' },
            { $set: { status: 'paid', paymentStatus: 'paid' } },
            { session }
          );
          confirmed = Boolean(claimed);
        }
      }

      if (!confirmed) {
        await markRefundDue(payment, booking, session);
        return 'refund_due';
      }

      await Payment.updateOne(
        { _id: payment._id, status: { $nin: FINISHED } },
        { $set: { status: 'paid', paidAt: new Date() } },
        { session }
      );
      return 'paid';
    });
  } finally {
    await session.endSession();
  }
}

// Customer payment er por browser theke eta dake. Return: { status, bookingId }.
export async function confirmPayment(user, sessionId) {
  // customerId o query te, tai onno customer er session id diye 404 pay.
  const payment = await Payment.findOne({ stripeSessionId: sessionId, customerId: user._id });
  if (!payment) throw new AppError(404, 'Payment not found');

  // Already shesh hole Stripe ke ar jiggesh kori na.
  if (FINISHED.includes(payment.status)) return { status: payment.status, bookingId: payment.bookingId };

  const stripeSession = await retrieveCheckoutSession(sessionId);
  if (!isRealPayment(stripeSession, payment)) {
    throw new AppError(409, 'Payment is not completed');
  }

  const status = await savePayment(payment._id);
  return { status, bookingId: payment.bookingId };
}
