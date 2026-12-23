# Vehicle CRUD and Ownership

(The first plan called this "Equipment". RideNest rents only cars and bikes, so the name is **Vehicle** everywhere.)

| Operation | Who | Logic |
|---|---|---|
| Create | Owner | `ownerId = req.user._id`. Ignore any `ownerId` in the body |
| Read list | Public | Only `status: 'published'` |
| Read one | Public | Published; hidden ones return 404 |
| Read own | Owner | All of the owner's vehicles, including hidden |
| Update | Owner | Only allowed fields, only own vehicle |
| Delete | Owner | Only own vehicle, only without active bookings |

## Ownership: put it in the query

```js
const vehicle = await Vehicle.findOneAndUpdate(
  { _id: id, ownerId: req.user._id },
  { $set: changes },
  { returnDocument: 'after', runValidators: true }
);
if (!vehicle) throw new AppError(404, 'Vehicle not found');
```

`returnDocument: 'after'` returns the updated record. Older tutorials use `new: true`, now deprecated in Mongoose.

One query finds and checks together, so the check cannot be forgotten. (Written this way for reading; in the project the service receives `ownerId` as a parameter.)

## Rules

- `changes` is the output of Zod, never `req.body`. Otherwise someone could send `{ "ownerId": "..." }`.
- `category` cannot change after creation.
- A bike with `with_driver` is refused with 400. On update, compare against the *saved* category.
- Image URLs must be HTTPS and from hosts listed in `next.config.mjs` `images.remotePatterns`. An unlisted host makes `next/image` crash the page.
- **Price change** does not affect existing bookings; they store a snapshot.
- **Delete** is refused with 409 while a booking is `pending`, `paid` or `approved`. The owner can hide the vehicle instead.

## বুঝে নিন

- `ownerId` body থেকে না নিয়ে `req.user` থেকে নিই কেন?
- `findById` করে পরে `if` দিয়ে owner মেলানোর চেয়ে query-তে রাখা ভালো কেন?
- দাম বদলালে পুরোনো booking-এর দাম বদলায় না কেন?
