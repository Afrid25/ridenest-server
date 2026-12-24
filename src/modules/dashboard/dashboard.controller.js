import * as dashboardService from './dashboard.service.js';

export async function stats(req, res) {
  const data = await dashboardService.getStats(req.user);
  res.json({ success: true, data });
}
