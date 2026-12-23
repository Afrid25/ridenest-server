import * as bookingService from './booking.service.js';

export async function create(req, res) {
  const booking = await bookingService.createBooking(req.user._id, req.body);
  res.status(201).json({ success: true, data: booking });
}

export async function mine(req, res) {
  const { items, meta } = await bookingService.listMyBookings(req.user._id, req.validatedQuery);
  res.json({ success: true, data: items, meta });
}

export async function requests(req, res) {
  const { items, meta } = await bookingService.listOwnerRequests(req.user._id, req.validatedQuery);
  res.json({ success: true, data: items, meta });
}

export async function getOne(req, res) {
  const booking = await bookingService.getBooking(req.user, req.params.id);
  res.json({ success: true, data: booking });
}

export async function edit(req, res) {
  const booking = await bookingService.editBooking(req.user._id, req.params.id, req.body);
  res.json({ success: true, data: booking });
}

export async function cancel(req, res) {
  const booking = await bookingService.cancelBooking(req.user._id, req.params.id);
  res.json({ success: true, data: booking });
}

export async function decision(req, res) {
  const booking = await bookingService.decideBooking(req.user._id, req.params.id, req.body.decision);
  res.json({ success: true, data: booking });
}

export async function complete(req, res) {
  const booking = await bookingService.completeBooking(req.user._id, req.params.id);
  res.json({ success: true, data: booking });
}

export async function remove(req, res) {
  await bookingService.deleteBooking(req.user._id, req.params.id);
  res.json({ success: true, data: null });
}
