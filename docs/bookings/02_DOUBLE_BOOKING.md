# Preventing Double Booking

The main business rule, and the design decision for the README.

## Why the obvious solution fails

"Search for an overlapping booking; if there is none, save" has a gap:

```text
time   Customer A                 Customer B
 1     checks: dates are free
 2                                checks: dates are free
 3     saves booking
 4                                saves booking      <- double booking
```

This is a **race condition**. Both checks were correct when they ran.

## Our solution

One record per vehicle per day in `bookedDays`, with a **unique index** on `{ vehicleId, date }`.

A booking for 24 to 26 December inserts three records:

| vehicleId | date | bookingId |
|---|---|---|
| V1 | 2026-12-24 | B1 |
| V1 | 2026-12-25 | B1 |
| V1 | 2026-12-26 | B1 |

If B2 wants 26 to 28 December, its insert for the 26th fails, because MongoDB allows only one record for `V1 + 2026-12-26`. There is no gap between checking and saving: the insert **is** the check.

## Code

```js
const now = new Date();
const holdExpiresAt = new Date(now.getTime() + 30 * 60 * 1000);

try {
  await mongoose.connection.transaction(async (session) => {
    // remove expired holds that the TTL cleanup has not reached yet
    await BookedDay.deleteMany(
      { vehicleId, date: { $in: days }, expiresAt: { $lt: now } },
      { session }
    );
    [booking] = await Booking.create([{ ...data, holdExpiresAt }], { session });
    await BookedDay.insertMany(
      days.map((date) => ({ vehicleId, date, bookingId: booking._id, expiresAt: holdExpiresAt })),
      { session }
    );
  });
} catch (err) {
  if (err.code === 11000) throw new AppError(409, 'These dates were just booked');
  throw err;
}
```

`let booking;` is declared above the `try`. `days` comes from `utils/dates.js`.

**Why a transaction?** If the third day is taken, the first two days and the booking must disappear too. All or nothing.

When two requests collide, MongoDB may retry one of them internally. On the retry it meets the saved record and fails with `11000`, which becomes our 409.

This snippet has not been run against a real database yet. Your concurrency test below is what proves it.

## Life of the lock

| Event | Action on `bookedDays` |
|---|---|
| Booking created | Insert with `expiresAt` |
| Payment verified | `$unset` `expiresAt` (permanent) |
| Cancelled or rejected | Delete by `bookingId` |
| 30 minutes unpaid | TTL index deletes |

## Calendar

`GET /api/vehicles/:id/booked-days` returns taken dates so the form can disable them. That is only for convenience. The unique index is the protection.

## Requirements and test

- Transactions need a replica set. MongoDB Atlas has one, a plain local `mongod` does not, so use Atlas in development too.
- Before the first booking, confirm in Atlas that the unique index exists.
- `scripts/testDoubleBooking.js`: send the same booking twice with `Promise.allSettled`, from two customers. Expect exactly one 201 and one 409. Run it several times. Show this in the interview.

## বুঝে নিন

দুজন একসাথে খাতা দেখে "সিট খালি" ভাবতে পারে। কিন্তু সিটের চাবি যদি একটাই হয়, যে আগে নেবে সে-ই পাবে। Unique index হলো সেই একটা চাবি।

- Race condition নিজের ভাষায় বলুন।
- Frontend calendar-এ তারিখ disable থাকলেও server-এ কেন লাগে?
- Transaction না থাকলে ৩ দিনের booking-এ কী ভুল হতে পারত?
- Hourly rental চাইলে এই design কীভাবে বদলাতেন?
