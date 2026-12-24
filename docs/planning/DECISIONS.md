# Decisions

One row for each choice an interviewer may question. "Changed" means it differs from the starter documents.

| # | Decision | Why | Cost we accept |
|---|---|---|---|
| D1 | JavaScript on client and server (**changed** from TypeScript client) | Must explain every line; one less thing to learn in two days | No compile-time types, so Zod validation matters more |
| D2 | Stripe Checkout, test mode | Hosted card page, simple API, supports BDT; no card data touches our server | No webhook in this version, so the client page must call `/confirm` |
| D3 | Daily rental only (**changed** from hourly + daily) | One lock record per day makes double-booking protection simple and provable | No hourly rental |
| D4 | JWT in an HttpOnly cookie | JavaScript cannot read it, so XSS cannot copy the token | Needs SameSite thinking |
| D5 | Browser calls `/api` on the Next.js domain; Next.js forwards to Express | Cookie becomes first-party. Two `*.vercel.app` sites are different sites, and browsers may block third-party cookies | One extra network hop |
| D6 | JWT holds only the user ID; role and status are read from the database on each request | Blocking or changing a role works immediately | One small query per private request |
| D7 | Double booking stopped by a **unique index** on `vehicleId + date` | The database rejects the second insert even at the same millisecond | An extra collection, `bookedDays` |
| D8 | Booking is confirmed only after Stripe says the session is paid | Anyone can type a `session_id` into the URL by hand | One extra API call |
| D9 | Late or duplicate payment becomes `refund_due` | Money received must never disappear silently | Admin refunds by hand |
| D10 | Vehicles are deleted for real; bookings keep a snapshot (title, image, price) | History stays readable | A little duplicated data |
| D11 | Google login is refused if the email already has a password account | Emails are not verified at registration, so silent linking could join a stranger's account to yours | User must use their password |
| D12 | Vehicle images are URLs | File upload is a bonus | Owner needs a hosted image |

**For the README's "one design decision":** use D7. It is the most interesting and can be demonstrated live.

## What we took from the Railway Express docs

Kept: one folder per topic, decisions written with reasons, separate API contracts, schema and index files.
Dropped: SRS, use cases, epics, dependency map, OpenAPI. That set is hundreds of kilobytes for a much larger system. For two days it would cost build time without helping you explain the code.
