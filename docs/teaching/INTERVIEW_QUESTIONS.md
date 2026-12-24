# Interview Questions

Say each answer aloud in under a minute, then open the code that proves it.

| Topic | Question | Doc |
|---|---|---|
| Auth | What happens from clicking "Login" to seeing the dashboard? | `authentication/01`, `02` |
| Auth | Can someone read a JWT? Can they change it? | `authentication/02` |
| Auth | Why a cookie and not localStorage? What about CSRF? | `authentication/02` |
| Auth | You block a user who is logged in. When does it take effect? | `dashboards/ADMIN_MANAGEMENT` |
| Auth | Authentication, role check, ownership check: what is the difference? | `authentication/04` |
| API | What does each layer do: route, middleware, controller, service? | `architecture/SYSTEM` |
| API | Why validate on the server too? | `api/CONVENTIONS` |
| Data | Show how page 3 of a filtered list is found | `vehicles/SEARCH...` |
| Data | What is an index? Which one here is a business rule? | `database/INDEXES` |
| Booking | Two people book the same car at the same second. What happens? | `bookings/02` |
| Booking | Why a transaction? | `bookings/02` |
| Payment | I open your success URL with a made-up `session_id`. Did I get a free car? | `payments/02` |
| Payment | The customer refreshes after paying, so `/confirm` runs twice. Then? | `payments/02` |
| Next.js | What does `proxy.js` do, and why is it not security? | `authentication/05` |
| Design | What would you improve with one more week? | below |

## Honest answers to prepare

- **"Did you use AI?"** The brief allows it. Say where you used it, then explain the code.
- **"What is weak in this project?"** Refunds are manual, a copied token works until it expires, emails are not verified, there is no login rate limit, and search will slow down with a lot of data. Name the fix for each.
- **"One more week?"** Refresh tokens, email verification, image upload, hourly rental.

If you do not know: "I am not sure. I would check X first." A guess that turns out wrong looks worse.

## Practice

Open a random file from your repo and explain it line by line for two minutes. Do this for five files before the interview.
