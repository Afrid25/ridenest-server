import { listAllBookings } from '../bookings/booking.service.js';
import * as adminService from './admin.service.js';

export async function users(req, res) {
  const { items, meta } = await adminService.listUsers(req.validatedQuery);
  res.json({ success: true, data: items, meta });
}

export async function changeRole(req, res) {
  const user = await adminService.changeRole(req.user._id, req.params.id, req.body.role);
  res.json({ success: true, data: user });
}

export async function changeStatus(req, res) {
  const user = await adminService.changeStatus(req.user._id, req.params.id, req.body.status);
  res.json({ success: true, data: user });
}

export async function bookings(req, res) {
  const { items, meta } = await listAllBookings(req.validatedQuery);
  res.json({ success: true, data: items, meta });
}

export async function payments(req, res) {
  const { items, meta } = await adminService.listPayments(req.validatedQuery);
  res.json({ success: true, data: items, meta });
}

export async function markRefunded(req, res) {
  const payment = await adminService.markRefunded(req.params.id);
  res.json({ success: true, data: payment });
}
