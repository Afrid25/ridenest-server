# Admin and Dashboard API

Logic: `dashboards/`

| Method | Path | Access |
|---|---|---|
| GET | `/api/dashboard/stats` | Any logged-in role |
| GET | `/api/admin/users` | Admin |
| PATCH | `/api/admin/users/:id/role` | Admin |
| PATCH | `/api/admin/users/:id/status` | Admin |
| GET | `/api/admin/bookings` | Admin |
| GET | `/api/admin/payments` | Admin |
| PATCH | `/api/admin/payments/:id/refunded` | Admin |

## GET /dashboard/stats

Customer: `{ totalBookings, upcoming, completed, totalSpent, recent: [] }`
Owner: `{ vehicles, awaitingApproval, active, earnings, byStatus: [] }`
Admin: `{ users, vehicles, bookings, revenue, refundsDue, monthlyRevenue: [] }`

## GET /admin/users

Query: `search`, `role`, `status`, `page`, `limit`. **200** list with `meta`.

## PATCH /admin/users/:id/role

`{ "role": "owner" }` · **200** · **400** · **404** · **409** yourself, or an owner who still has vehicles

## PATCH /admin/users/:id/status

`{ "status": "blocked" }` or `"active"` · **200** · **404** · **409** yourself

## GET /admin/bookings and /admin/payments

Query: `status`, `page`, `limit`. **200** list with `meta`.

## PATCH /admin/payments/:id/refunded

**200** · **409** status is not `refund_due`
