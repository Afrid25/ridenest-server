import * as paymentService from './payment.service.js';

export async function init(req, res) {
  const data = await paymentService.startPayment(req.user, req.body.bookingId);
  res.json({ success: true, data });
}
