# Roadmap

**Deadline: 24 December 2026, 11:59 PM.** Plan written on 22 December at night, so there are about two days.

## Why the order changed

The original plan builds all frontend, then all backend, then integrates (step 11) and deploys (step 12). With two days that is risky: cookie, Google login and payment callback problems appear only on the live site, and would show up in the last hours.

Instead, build **one feature end to end** (API, then UI, then test, then deploy). The 13 steps are the same work in a safer order.

## Schedule

Hours are targets, not measurements. Adjust them to your real pace.

| When | Steps | Finished when |
|---|---|---|
| Tue 22, night | 1, 2 (setup only), 5 | Both repos public. Live client calls live `/api/health` |
| Wed 23, morning | 6 + 3 | Register, login, Google and `/dashboard` redirect work **live** |
| Wed 23, midday | 7 + 4 | Owner CRUD works; listing filters and paginates from the server |
| Wed 23, afternoon | 8 | Two simultaneous bookings: one succeeds, one gets 409 |
| Wed 23, evening | 9 | Sandbox payment moves a booking to `paid` on the live site |
| Thu 24, 07:00-10:00 | 10 | Three dashboards show database numbers; admin can block a user |
| Thu 24, 10:00-13:00 | 2 (home page), 11, 12 | Checklist passed, README finished |
| **Thu 24, 13:00** | **Feature freeze** | Only bug fixes after this |
| Thu 24, 14:00-19:00 | 13 | Both videos recorded |
| Thu 24, 19:00-22:00 | Submit | Links opened in an incognito window, form sent |

Do tonight, because they can block you later: create the SSLCommerz sandbox store, the Google OAuth client ID, and the MongoDB Atlas cluster.

## If you fall behind

Cut in this order: animations, extra home page sections, charts (plain count cards meet the brief), profile page, location filter. **Never cut:** server-side payment verification, double-booking protection, role checks, Google login, the videos.

## Working rule

Understand, build, test, explain aloud, commit. If you use AI for a piece of code, do not commit it until you can explain every line.

## Suggested commits

Commit each one when that part really works. Do not create them all at the end.

**Server**
```text
set up express app with health route
connect mongodb atlas
add central error handler
add user model and register route
login route, set jwt in httponly cookie
add verifyToken and requireRole
google login with id token check
vehicle model and owner crud
search, filter, sort and pagination for vehicles
create booking with day locks
fix: return 409 when dates are already taken
owner can approve or reject paid bookings
start sslcommerz payment session
verify payment with validation api before confirming
stats for each role
admin can block users and change roles
```

**Client**
```text
next.js setup with tailwind and shadcn
navbar and footer
sign in and sign up pages
protect dashboard, send user back after login
vehicle list with filters in the url
vehicle details and booking form
customer bookings page with payment status
owner dashboard and vehicle form
admin users and payments tables
empty and error states for all lists
```
