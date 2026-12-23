# Booking API

Logic: `bookings/`

| Method | Path | Access |
|---|---|---|
| POST | `/api/bookings` | Customer |
| GET | `/api/bookings/mine` | Customer |
| GET | `/api/bookings/requests` | Owner |
| GET | `/api/bookings/:id` | Its customer, its owner, admin |
| PATCH | `/api/bookings/:id` | Its customer |
| PATCH | `/api/bookings/:id/cancel` | Its customer |
| PATCH | `/api/bookings/:id/decision` | Its owner |
| PATCH | `/api/bookings/:id/complete` | Its owner |
| DELETE | `/api/bookings/:id` | Its customer |

Lists accept `status`, `page`, `limit`. For someone else's booking, every route answers **404**.

## POST /

```json
{ "vehicleId": "...", "startDate": "2026-12-28", "endDate": "2026-12-30", "rentalMode": "self_drive" }
```
Any `total` in the body is ignored.
**201** booking with `total` and `holdExpiresAt` · **400** bad dates or mode · **404** vehicle not available · **409** dates taken

## GET /requests

Bookings for this owner's vehicles that are not `pending` or `expired`; unpaid ones need no decision. Includes the customer's name and email.

## PATCH /:id

```json
{ "startDate": "2026-12-29", "endDate": "2026-12-31" }
```
**200** with new `total` · **400** · **409** not pending, hold expired, or dates taken

## PATCH /:id/cancel

**200** · **409** not `pending` or `paid`. If it was paid, `paymentStatus` becomes `refund_due`.

## PATCH /:id/decision

```json
{ "decision": "approved" }
```
`approved` or `rejected`. **200** · **409** not `paid`

## PATCH /:id/complete

**200** · **409** not `approved`, or `endDate` not reached

## DELETE /:id

**200** · **409** not `cancelled` or `expired`, or money was involved
