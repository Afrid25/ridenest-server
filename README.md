# RideNest server

REST API for RideNest, a car and bike rental marketplace. Customers book vehicles by the day and pay online, owners approve bookings, and admins manage users and payments.

## Links

| What | Link |
|---|---|
| Live server | https://ridenest-server-omega.vercel.app/api/health |
| Live client | https://ridenest-client-omega.vercel.app |
| Client repo | https://github.com/Afrid25/ridenest-client- |

Test logins for each role are in the client README.

## Tech stack

Node.js, Express 5, MongoDB Atlas with Mongoose, JWT, bcrypt, Google login, Zod, Stripe Checkout (test mode).

## Roles

| Role | Main permissions |
|---|---|
| Customer | Book, pay, edit dates before paying, cancel, delete own unpaid cancelled bookings |
| Owner | Manage own vehicles, approve, reject and complete bookings for them |
| Admin | See all users, bookings and payments, change roles, block users, record refunds |

Every private route runs `verifyToken`. Role routes also run `requireRole`. Ownership is checked inside the database query, so another user's record answers 404.

## Main routes

| Module | Routes |
|---|---|
| Auth | `POST /api/auth/register`, `/login`, `/google`, `/logout`, `GET /api/auth/me` |
| Vehicles | `GET /api/vehicles` (search, filter, sort, pagination), `GET /:id`, `GET /:id/booked-days`, `GET /mine`, `POST /`, `PATCH /:id`, `DELETE /:id` |
| Bookings | `POST /api/bookings`, `GET /mine`, `GET /requests`, `GET /:id`, `PATCH /:id`, `PATCH /:id/cancel`, `/decision`, `/complete`, `DELETE /:id` |
| Payments | `POST /api/payments/init`, `POST /api/payments/confirm` |
| Dashboard | `GET /api/dashboard/stats` |
| Admin | `/api/admin/users`, `/api/admin/bookings`, `/api/admin/payments` |

Full request and response details are in [docs/api](docs/api).

## Where the token is stored and why

Login returns a JWT in an **HttpOnly cookie**, not in the response body. Page JavaScript cannot read it, so an XSS bug cannot steal it. The cookie is `SameSite=Lax`, and `Secure` in production.

The token holds only the user ID. Role and status are read from the database on each request, so blocking a user works at once.

## Design decision: no double booking

"Check if the dates are free, then save" fails when two requests arrive together. Instead, each booked day is one record in `bookedDays`, with a **unique index** on `vehicleId + date`. MongoDB refuses the second insert and the API answers 409. The booking and its days are saved in one transaction, so a failed booking leaves nothing behind.

To see it, start the server and run `node scripts/testDoubleBooking.js`.

## Setup

```bash
git clone https://github.com/Afrid25/ridenest-server.git
cd ridenest-server
npm install
cp .env.example .env
# fill in .env, then:
npm run seed
node scripts/seedVehicles.js
npm run dev
```

Transactions need a replica set, so use MongoDB Atlas for development too.

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | Atlas connection string, including the database name |
| `JWT_SECRET` | Long random text |
| `GOOGLE_CLIENT_ID` | Same OAuth client ID as the client app |
| `STRIPE_SECRET_KEY` | Stripe test key |
| `CLIENT_URL` | Client address, no slash at the end |
| `PORT` | Local only, default 5000 |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | First admin, used by `npm run seed` |
| `SEED_OWNER_EMAIL`, `SEED_OWNER_PASSWORD` | Demo owner, used by `seedVehicles.js` |

## Known limitations

- No Stripe webhook. If the customer closes the browser right after paying, the booking stays unconfirmed.
- Refunds are made by hand in Stripe, then recorded by an admin.
- Emails are not verified, and login has no rate limit.
