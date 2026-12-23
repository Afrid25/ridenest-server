# Dashboard Stats

One endpoint, `GET /api/dashboard/stats`. The server chooses the numbers from `req.user.role`; the client cannot ask for another role's data.

| Role | Cards | List or chart |
|---|---|---|
| Customer | Total bookings, upcoming, completed, total spent | 5 latest bookings |
| Owner | Vehicles, waiting for approval, active bookings, earnings | Bookings by status |
| Admin | Users, vehicles, bookings, revenue, refunds due | Revenue for the last 6 months |

## Definitions

Write these down, because "how did you calculate this?" is a likely question.

- **Upcoming:** `paid` or `approved`, and `endDate` is today or later.
- **Total spent:** sum of `total` where `paymentStatus` is `paid`.
- **Earnings (owner):** sum of `total` for `approved` and `completed` bookings.
- **Revenue (admin):** sum of `amount` of payments with status `paid`. Refunded ones are not included.

## Example

```js
const [result] = await Booking.aggregate([
  { $match: { ownerId: req.user._id, status: { $in: ['approved', 'completed'] } } },
  { $group: { _id: null, earnings: { $sum: '$total' } } },
]);
const earnings = result?.earnings ?? 0;
```

- `$match` first, so fewer documents continue.
- `aggregate` does **not** convert strings to ObjectId as `find` does. `req.user._id` is already an ObjectId. If you pass a string you get 0 with no error.
- With no bookings the array is empty, which is why there is `?? 0`.
- Group monthly revenue with `$dateToString` and `timezone: 'Asia/Dhaka'`.

## বুঝে নিন

- সব booking এনে JavaScript-এ যোগ না করে aggregation কেন?
- নতুন owner-এর dashboard-এ `NaN` না এসে `0` আসে কেন?
