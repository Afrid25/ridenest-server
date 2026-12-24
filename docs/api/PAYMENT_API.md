# Payment API

Logic: `payments/`

| Method | Path | Called by | Protection |
|---|---|---|---|
| POST | `/api/payments/init` | Customer | `verifyToken`, `requireRole('customer')` |
| POST | `/api/payments/confirm` | Customer | `verifyToken`, `requireRole('customer')`, then Stripe is asked |

There is no webhook and no callback route. Stripe sends the browser to the Next.js page, and the page calls `/confirm`.

## POST /init

```json
{ "bookingId": "..." }
```
**200** `{ "gatewayUrl": "https://checkout.stripe.com/..." }` · **400** bad id · **404** not your booking · **409** not pending or hold expired · **502** Stripe problem

The client then runs `window.location.href = gatewayUrl`. The amount is always `booking.total`; the client cannot send one.

Stripe sends the customer back to one of:

- `${CLIENT_URL}/dashboard/customer/bookings/<id>?session_id=cs_test_...` after paying
- `${CLIENT_URL}/dashboard/customer/bookings/<id>?payment=cancelled` if they cancel

## POST /confirm

```json
{ "sessionId": "cs_test_..." }
```
**200** `{ "status": "paid" | "refund_due", "bookingId": "..." }` · **400** bad session id · **404** no payment of yours has this session · **409** Stripe says it is not paid, or the details do not match · **502** Stripe problem

- Safe to call twice: a finished payment answers with its status and changes nothing.
- A late payment, a second payment for the same booking, or a changed amount answers 200 with `status: "refund_due"`.
- The page still shows the real status from `GET /api/bookings/:id`. The `status` here is only a hint for the message.
