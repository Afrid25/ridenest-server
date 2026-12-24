# Payment Verification

**Rule: the URL the customer returns to proves nothing.** Anyone can type `?session_id=...` into a browser. Only Stripe, asked from our server with our secret key, can confirm a payment.

## One function: `confirmPayment`

`POST /api/payments/confirm { sessionId }` is called by the customer's page after Stripe sends them back.

### Part 1: ask Stripe (outside the transaction)

1. Find our payment with `{ stripeSessionId, customerId: req.user._id }`. No match: **404**. This also stops one customer from confirming another customer's session.
2. If the payment is already `paid`, `refund_due` or `refunded`, answer with that status. Nothing more to do (safe to run twice).
3. `stripe.checkout.sessions.retrieve(sessionId)`.

| Check | Stops |
|---|---|
| `payment_status === 'paid'` | The customer opened Stripe's page but did not pay |
| `client_reference_id === payment.tranId` | A real session from some other payment |
| `currency === 'bdt'` | Paying in another currency |
| `amount_total === payment.amount * 100` | Paying less (Stripe counts BDT in poisha) |

If a check fails, change nothing and answer **409**. If Stripe itself fails, answer **502** and change nothing.

### Part 2: save (one transaction)

1. Read the payment again. If it is already `paid`, `refund_due` or `refunded`, stop.
2. Read the booking.
3. It can be confirmed only if it is `pending`, its hold has not expired, and `booking.total === payment.amount`.
4. `BookedDay.updateMany({ bookingId }, { $unset: { expiresAt: 1 } })`. `matchedCount` must equal `totalDays`; otherwise the hold was already lost.
5. **All good:** payment `paid`, booking `status: 'paid'`, `paymentStatus: 'paid'`.
6. **Not good:** payment `refund_due`. If the booking exists and its `paymentStatus` is `unpaid`, set that to `refund_due` too, so the customer sees it and cannot delete the booking. If locks were missing, also set the booking to `expired` and delete its remaining locks.

## Situations this handles

| Situation | Result |
|---|---|
| Customer refreshes the page after paying | The payment is already `paid`; nothing happens twice |
| Page calls confirm twice at once | One saves; the other sees `paid` and stops |
| Customer pays after the 30-minute hold | `refund_due`; the new customer keeps the dates |
| Customer pays the same booking in two tabs | First is `paid`, second is `refund_due` |
| Someone sends a made-up `sessionId` | No payment found, **404** |
| Someone sends another customer's `sessionId` | **404**, and Stripe is not even asked |
| Customer edited the dates and the total changed | Amounts differ, so `refund_due` |

Doing the same thing twice with the same result as once is called **idempotency**.

## What this version does not do

- **No webhook.** If the customer pays and closes the browser before the page calls `/confirm`, the payment stays `initiated` until they open the booking page again with the `session_id` link. A webhook would fix this; it is left out on purpose to keep the project small. Say this plainly in the README.
- **No automatic refund.** The admin sees `refund_due`, refunds in the Stripe dashboard, then presses "Mark refunded". The button only records it.

## বুঝে নিন

- `sessionId` আর `tranId`-এর পার্থক্য কী?
- Amount না মেলালে hacker কী করতে পারত?
- Idempotency কেন দরকার, একটা উদাহরণ দিন।
