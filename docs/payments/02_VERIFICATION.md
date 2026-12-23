# Payment Verification

**Rule: reaching the success URL proves nothing.** Anyone can send a request to it. Only the SSLCommerz validation API, called from our server, can confirm a payment.

## One function for both paths

The success callback and the IPN call the same `confirmPayment({ tranId, valId })`.

### Part 1: ask SSLCommerz (outside the transaction)

`GET https://sandbox.sslcommerz.com/validator/api/validationserverAPI.php` with `val_id`, `store_id`, `store_passwd`, `format=json`.

| Check | Stops |
|---|---|
| Our payment with `tranId` exists | Unknown transactions |
| `status` is `VALID` or `VALIDATED` | Fake or failed payments. `VALIDATED` means already checked once |
| `result.tran_id === payment.tranId` | Reusing a real `val_id` from another payment |
| `Number(result.amount) === payment.amount` and currency is `BDT` | Paying less |

If a check fails, change nothing and redirect with an error. If only `risk_level` is `1` (high risk), record the payment as `refund_due` and do not confirm the booking.

### Part 2: save (one transaction)

1. Read the payment again. If it is already `paid`, `refund_due` or `refunded`, stop. Nothing more to do.
2. Read the booking.
3. It can be confirmed only if it is `pending` and `booking.total === payment.amount`.
4. `BookedDay.updateMany({ bookingId }, { $unset: { expiresAt: 1 } })`. `matchedCount` must equal `totalDays`; otherwise the hold was already lost.
5. **All good:** payment `paid`, booking `status: 'paid'`, `paymentStatus: 'paid'`.
6. **Not good:** payment `refund_due`. If the booking exists and its `paymentStatus` is `unpaid`, set that to `refund_due` too, so the customer sees it and cannot delete the booking. If locks were missing, also set the booking to `expired` and delete its remaining locks.

## Situations this handles

| Situation | Result |
|---|---|
| Success callback and IPN arrive together | One saves; the other sees `paid` and stops |
| Customer refreshes the success page | Nothing happens twice |
| Customer pays after the 30-minute hold | `refund_due`; the new customer keeps the dates |
| Customer pays the same booking in two tabs | First is `paid`, second is `refund_due` |
| Someone calls the success URL with a fake `val_id` | Validation fails, nothing changes |
| Customer edited the dates and the total changed | Amounts differ, so `refund_due` |

Doing the same thing twice with the same result as once is called **idempotency**.

## Refunds

Refund is manual. The admin sees `refund_due`, refunds in the SSLCommerz panel, then presses "Mark refunded". The button only records it. Say this plainly in the README.

## বুঝে নিন

দোকানে কেউ টাকা পাঠানোর screenshot দেখালে আপনি সেটা বিশ্বাস না করে নিজের account দেখেন। Validation API হলো নিজের account দেখা; success URL শুধু screenshot।

- `tran_id` আর `val_id`-এর পার্থক্য কী?
- Amount না মেলালে hacker কী করতে পারত?
- Idempotency কেন দরকার, একটা উদাহরণ দিন।
