import * as bookingService from './booking.service.js';

export async function create(req, res) {
  const booking = await bookingService.createBooking(req.user._id, req.body);
  res.status(201).json({ success: true, data: booking });
}

export async function mine(req, res) {
  const { items, meta } = await bookingService.listMyBookings(req.user._id, req.validatedQuery);
  res.json({ success: true, data: items, meta });
}

export async function getOne(req, res) {
  const booking = await bookingService.getBooking(req.user, req.params.id);
  res.json({ success: true, data: booking });
}
