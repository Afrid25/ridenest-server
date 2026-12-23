# Register and Login

API contract: `api/AUTH_API.md`

## Register

1. Client checks the form with Zod (fast feedback).
2. Server checks again with its own Zod schema (real protection).
3. Role may be only `customer` or `owner`. If a request sends `admin`, answer 400.
4. Email is trimmed and lowercased.
5. `bcrypt.hash(password, 10)` creates the hash. The password itself is never stored or logged.
6. `User.create(...)`. If the unique index reports a duplicate (error code `11000`), answer 409.
7. Create the JWT, set the cookie, return the user without the hash.

We do not check "does this email exist?" first. Two requests could both pass that check. The unique index is the real guard.

## Login

1. Validate the body.
2. Find the user by email with `.select('+passwordHash')`.
3. No user, no `passwordHash` (Google account), or `bcrypt.compare` is false: answer **401 "Invalid email or password"** in all three cases.
4. Password is right but `status` is `blocked`: answer 403.
5. Create the JWT, set the cookie, return the user.

One message for all failures, so an attacker cannot use the login form to find registered emails.

## Why bcrypt

- It is one-way: a hash cannot be turned back into the password.
- It adds a random **salt**, so two users with the same password get different hashes.
- It is deliberately slow. `10` is the cost: each +1 doubles the work for an attacker.
- It uses only the first 72 bytes, so we limit passwords to 8 to 64 characters.

## The first admin

Nobody can register as admin. `scripts/seed.js` creates the first one, with the email and password from environment variables.

## বুঝে নিন

Hash হলো মাংস কিমা করার মতো: মাংস থেকে কিমা হয়, কিমা থেকে আগের মাংস ফেরত আসে না। Login-এর সময় আমরা hash খুলি না; নতুন password-কে একই নিয়মে মিলিয়ে দেখি।

- Encryption আর hashing-এর পার্থক্য কী?
- Client-এ validation থাকতে server-এ আবার কেন?
- "Email not found" আলাদা করে বলি না কেন?
