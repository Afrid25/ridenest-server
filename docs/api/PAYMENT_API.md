# Payment API

Logic: `payments/`

| Method | Path | Called by | Protection |
|---|---|---|---|
| POST | `/api/payments/init` | Customer | `verifyToken`, `requireRole('customer')` |
| POST | `/api/payments/success` | Browser, sent by SSLCommerz | Validation API |
| POST | `/api/payments/fail` | Browser, sent by SSLCommerz | Only changes `initiated` |
| POST | `/api/payments/cancel` | Browser, sent by SSLCommerz | Only changes `initiated` |
| POST | `/api/payments/ipn` | SSLCommerz server | Validation API |

## POST /init

```json
{ "bookingId": "..." }
```
**200** `{ "gatewayUrl": "https://sandbox.sslcommerz.com/..." }` · **404** not your booking · **409** not pending or hold expired · **502** gateway problem

The client then runs `window.location.href = gatewayUrl`.

## POST /success

Form data; we use `tran_id` and `val_id`. Runs `confirmPayment`, then **303** to:

`${CLIENT_URL}/dashboard/customer/bookings/<id>?payment=success` (or `failed`, `refund_due`)

The page shows the status from `GET /api/bookings/:id`. The query text is only a hint for the message; never treat it as proof.

If `tran_id` is unknown: 303 to `${CLIENT_URL}/dashboard`.

## POST /fail and /cancel

Payment `initiated` becomes `failed` or `cancelled`. Then 303 to the booking page.

A `failed` or `cancelled` payment can still become `paid` if a **valid** confirmation arrives later, because these two callbacks are not trusted.

## POST /ipn

Runs `confirmPayment` when `status` is `VALID`; ignores other statuses. **200** when processed, including repeats. If our database or the validation call fails, answer 500 and log it.
