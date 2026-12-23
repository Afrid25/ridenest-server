# Booking Rules and Status

## Rules when creating

1. Only a customer can book.
2. The vehicle is `published`, and `rentalMode` is one the vehicle offers.
3. `startDate` is today or later in **Asia/Dhaka** time. The server may run in UTC, so do not use its local date.
4. `endDate` is the same day or later. Both days count: 24 to 26 Dec is 3 days.
5. 1 to 30 days.
6. The server calculates `total`. A total sent by the browser is ignored.
7. The dates are free (`02_DOUBLE_BOOKING.md`).

A new booking is `pending` and holds the dates for **30 minutes**.

## Status flow

```text
            pays             owner            rental ends
 pending ---------> paid ----------> approved -----------> completed
    |                |  \
    |                |   \--> rejected  (refund_due)
    |                \------> cancelled (refund_due)
    |--> cancelled
    \--> expired (30 minutes without payment)
```

| From | To | By | What else happens |
|---|---|---|---|
| pending | paid | System, after payment verification | Days become permanent |
| pending | cancelled | Customer | Days released |
| pending | expired | System | Days released |
| paid | approved | Owner | |
| paid | rejected | Owner | Days released, `refund_due` |
| paid | cancelled | Customer | Days released, `refund_due` |
| approved | completed | Owner, from `endDate` onward | |

`refund_due` is set on both the booking's `paymentStatus` and its paid payment record.

Everything not in this table is refused with **409**. An approved booking cannot be cancelled in this version.

## Enforcing a transition

Put the expected status in the query:

```js
const booking = await Booking.findOneAndUpdate(
  { _id: id, ownerId, status: 'paid' },
  { $set: { status: 'approved' } },
  { returnDocument: 'after' }
);
if (!booking) throw new AppError(409, 'This booking can no longer be approved');
```

If the customer cancels at the same moment, only one of the two updates matches. When days or payments change too (cancel, reject), use a transaction.

## Edit (the U in CRUD)

A customer can change dates only while the booking is `pending` and `holdExpiresAt` is in the future. In one transaction: delete the old day locks, insert the new ones with the **same** expiry, recalculate `totalDays` and `total`. If the new dates are taken, everything rolls back and the old dates stay.

## Delete (the D in CRUD)

A customer can delete a booking only if it is `cancelled` or `expired` **and** `paymentStatus` is `unpaid`. Anything involving money stays forever. Payment records are never deleted.

## Expiry without a background job

The locks delete themselves (TTL index). The status text is corrected when bookings are read:

```js
await Booking.updateMany(
  { status: 'pending', holdExpiresAt: { $lt: new Date() } },
  { $set: { status: 'expired' } }
);
```

Call this at the start of booking lists, booking details and stats.

## বুঝে নিন

- একই সময়ে customer cancel আর owner approve করলে কী হবে?
- Total browser থেকে নিলে কেউ কী করতে পারত?
- `paid` booking delete করতে দিই না কেন?
