# Test Checklist

Run each section right after building the feature (Postman for API), then everything once on the live site. Postman stores the cookie after login; use a separate environment for each role.

## Auth
- [ ] Register works; the same email again gives 409
- [ ] Register with `role: "admin"` gives 400
- [ ] Atlas shows a hash, not the password
- [ ] Wrong password and unknown email give the same 401 message
- [ ] Private route without cookie gives 401; with one changed character in the token gives 401
- [ ] Customer calling an owner or admin route gives 403
- [ ] Blocked user is refused on the next request, with the old cookie
- [ ] Google login works on localhost and live
- [ ] Logged out, open `/dashboard/customer/bookings`, log in, land on that page
- [ ] `?redirect=https://google.com` and `?redirect=/.//google.com` do not leave the site
- [ ] Reload a private page: no logout, no 404

## Vehicles
- [ ] Owner B cannot edit or delete owner A's vehicle (404)
- [ ] Sending another `ownerId` in the body changes nothing
- [ ] Bike with `with_driver` gives 400
- [ ] Filters combine; page 2 has different items; `limit=9999` is refused
- [ ] Searching `.*` or `(` does not crash
- [ ] Delete with an active booking gives 409

## Bookings
- [ ] Yesterday's date and end before start give 400
- [ ] A `total` of 1 in the body is ignored
- [ ] Two simultaneous requests: one 201, one 409
- [ ] Partly overlapping dates give 409, and the failed booking left no locks in `bookedDays`
- [ ] Edit dates: total changes, old days become free
- [ ] Edit to taken dates: 409, old dates still held
- [ ] Unpaid for 30 minutes: `expired`, dates free (shorten the hold while testing)
- [ ] Owner cannot approve an unpaid booking

## Payments
- [ ] Successful sandbox payment: booking and payment are `paid`
- [ ] POST to `/confirm` with a made-up or unpaid `sessionId`: nothing changes (404 or 409)
- [ ] Confirm twice: nothing changes the second time
- [ ] Cancel on the Stripe page: booking still `pending`, can pay again
- [ ] Pay after the hold expired: `refund_due`
- [ ] Another customer's `sessionId` on `/confirm`: 404

## Admin and UI
- [ ] Stats equal a manual count in Atlas
- [ ] Admin cannot block or change themselves
- [ ] New account with no data: empty states, zeros, no `NaN`
- [ ] Server stopped: error state with "Try again"
- [ ] 360px, 768px, 1280px without horizontal scroll

## Security
- [ ] `.env` never committed: `git log --all -- .env` prints nothing
- [ ] No API response contains `passwordHash`
- [ ] Error responses contain no stack trace
