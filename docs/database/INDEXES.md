# Indexes

| Collection | Index | Purpose |
|---|---|---|
| users | `{ email: 1 }` unique | No duplicate accounts; fast login |
| users | `{ googleId: 1 }` unique, `sparse: true` | One account per Google user; ignores users without the field |
| vehicles | `{ status: 1, category: 1, pricePerDay: 1 }` | Listing filters and price sort |
| vehicles | `{ status: 1, createdAt: -1 }` | Latest first |
| vehicles | `{ ownerId: 1 }` | Owner's vehicles |
| **bookedDays** | `{ vehicleId: 1, date: 1 }` **unique** | **Prevents double booking** |
| bookedDays | `{ expiresAt: 1 }`, `expireAfterSeconds: 0` (TTL) | MongoDB deletes unpaid holds by itself |
| bookedDays | `{ bookingId: 1 }` | Release or confirm one booking's days |
| bookings | `{ customerId: 1, createdAt: -1 }` | Customer history |
| bookings | `{ ownerId: 1, status: 1 }` | Owner requests |
| payments | `{ tranId: 1 }` unique | One payment per transaction id; matches Stripe `client_reference_id` |
| payments | `{ stripeSessionId: 1 }` unique, `sparse: true` | Find a payment from the Stripe session on confirm; ignores payments with no session yet |
| payments | `{ bookingId: 1 }` | Payments of a booking |

## Notes

- **A TTL index** deletes a document after the time in the field. The cleanup runs about once a minute, so our code never depends on exact timing. Documents without `expiresAt` are never deleted; that is why payment *removes* the field.
- **Unique indexes are part of the logic, not only speed.** Check in Atlas (Collections, Indexes) that `vehicleId_1_date_1` exists before testing bookings. If duplicate data existed first, the index silently fails to build.
- Our text search uses "contains" matching, which cannot use a normal index well. That is fine for a small demo; Atlas Search is the upgrade.

## বুঝে নিন

Unique index-কে ভাবুন সিনেমা হলের সিট নম্বরের মতো: একই সিট দুজনের নামে লেখাই যায় না, কাউন্টারে যত ভিড়ই হোক।

- "আগে check করে তারপর save" করলেই তো হয়, unique index কেন লাগবে?
- TTL index পুরোনো hold মুছে দিলে paid booking কেন মোছে না?
