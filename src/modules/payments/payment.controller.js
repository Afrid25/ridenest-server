import * as paymentService from './payment.service.js';

export async function init(req, res) {
  const data = await paymentService.startPayment(req.user, req.body.bookingId);
  res.json({ success: true, data });
}

export async function confirm(req, res) {
  const data = await paymentService.confirmPayment(req.user, req.body.sessionId);
  res.json({ success: true, data });
}
