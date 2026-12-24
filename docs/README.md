# RideNest Documentation

RideNest is a car and bike rental marketplace. Customers book by the day and pay online, owners list vehicles and approve bookings, and admins manage users and payments.

**Stack:** Next.js (JavaScript) · Express (JavaScript, ES modules) · MongoDB Atlas + Mongoose · JWT · Stripe Checkout (test mode)

## How to use this folder

Work on one feature at a time:

1. Read the feature's logic file (for example `authentication/02_JWT_AND_COOKIE.md`).
2. Read its contract in `api/` (what goes in, what comes out).
3. Build it yourself.
4. Run its rows in `testing/TEST_CHECKLIST.md`.
5. Answer the "বুঝে নিন" questions aloud without looking. If you cannot, do not move on.
6. Commit.

If the code and a doc disagree, fix whichever is wrong in the same commit.

## Which file for which step

Step numbers are from the original 13-step roadmap. The recommended **order** is in `planning/ROADMAP.md`.

| Step | Read |
|---|---|
| 1 Planning | `planning/`, `architecture/`, `database/` |
| 2 Frontend foundation | `frontend/THEME_AND_STATES.md`, `frontend/PAGES.md` |
| 3 Auth UI | `authentication/05_PROTECTED_ROUTES.md`, `frontend/PAGES.md` |
| 4 Vehicle UI | `vehicles/SEARCH_FILTER_SORT_PAGINATION.md` |
| 5 Backend foundation | `architecture/FOLDER_STRUCTURE.md`, `api/CONVENTIONS.md` |
| 6 Auth backend | `authentication/01` to `04`, `api/AUTH_API.md` |
| 7 Vehicle API | `vehicles/`, `api/VEHICLE_API.md` |
| 8 Booking | `bookings/`, `api/BOOKING_API.md` |
| 9 Payment | `payments/`, `api/PAYMENT_API.md` |
| 10 Dashboards | `dashboards/`, `api/ADMIN_API.md` |
| 11 Testing | `testing/TEST_CHECKLIST.md` |
| 12 Deployment | `deployment/DEPLOY.md` |
| 13 Videos | `teaching/` |

## One home for each fact

| Question | File |
|---|---|
| Why did we choose this? | `planning/DECISIONS.md` |
| How does the logic work? | the feature folder |
| What is the exact URL, body, or error? | `api/` |
| What fields are stored? | `database/SCHEMAS.md` |
