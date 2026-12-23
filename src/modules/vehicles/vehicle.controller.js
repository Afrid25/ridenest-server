import * as vehicleService from './vehicle.service.js';

export async function list(req, res) {
  const { items, meta } = await vehicleService.listVehicles(req.validatedQuery);
  res.json({ success: true, data: items, meta });
}

export async function mine(req, res) {
  const vehicles = await vehicleService.listOwnerVehicles(req.user._id);
  res.json({ success: true, data: vehicles });
}

export async function getOne(req, res) {
  const vehicle = await vehicleService.getPublishedVehicle(req.params.id);
  res.json({ success: true, data: vehicle });
}

export async function bookedDays(req, res) {
  const days = await vehicleService.getBookedDays(req.params.id);
  res.json({ success: true, data: days });
}

export async function create(req, res) {
  const vehicle = await vehicleService.createVehicle(req.user._id, req.body);
  res.status(201).json({ success: true, data: vehicle });
}

export async function update(req, res) {
  const vehicle = await vehicleService.updateVehicle(req.user._id, req.params.id, req.body);
  res.json({ success: true, data: vehicle });
}

export async function remove(req, res) {
  await vehicleService.deleteVehicle(req.user._id, req.params.id);
  res.json({ success: true, data: null });
}
