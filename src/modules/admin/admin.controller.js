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

