# Stripe Checkout Payment Flow

Test mode only. No real money. Official docs: https://docs.stripe.com/payments/checkout

```text
1 Customer clicks "Pay"
2 POST /api/payments/init { bookingId }              -> Express
3 Express creates a payment record (initiated)
4 Express creates a Checkout Session at Stripe        -> session.url
5 Browser goes to session.url, customer pays on Stripe's page
6 Stripe sends the browser back to our client page    -> ?session_id=cs_test_...
7 The page calls POST /api/payments/confirm { sessionId }
8 Express asks Stripe: "is this session really paid?"
9 Express saves the result in one transaction
```

There is **no webhook** and no server-to-server callback in this version. The browser comes back to the Next.js page, and that page asks our server to confirm.

## Starting a payment

1. The booking belongs to this customer, is `pending`, and its hold has not expired. Otherwise 409.
2. Create `tranId`: `RN` + timestamp + random characters, 30 characters at most.
3. Save a payment: `initiated`, amount = `booking.total`.
4. Create a Checkout Session (`stripe.js`, the only file that talks to Stripe). If Stripe fails, mark the payment `failed` and answer 502.
5. Save `session.id` as `stripeSessionId` and return `{ gatewayUrl: session.url }`.

| Field | Value |
|---|---|
| `mode` | `payment` |
| `currency` | `bdt` |
| `unit_amount` | `booking.total * 100`. Stripe counts BDT in poisha (1 taka = 100 poisha) |
| `client_reference_id` | our `tranId` |
| `product_data.name` | vehicle title |
| `success_url` | `${CLIENT_URL}/dashboard/customer/bookings/<id>?session_id={CHECKOUT_SESSION_ID}` |
| `cancel_url` | `${CLIENT_URL}/dashboard/customer/bookings/<id>?payment=cancelled` |
| `expires_at` | not set. The booking hold (30 minutes) is the real time limit; late payment is handled below |

`{CHECKOUT_SESSION_ID}` is a placeholder. Stripe replaces it with the real id when it sends the customer back.

## Coming back

- The success and cancel URLs point to **Next.js** (`CLIENT_URL`), not to Express. No Express route receives a callback from Stripe.
- The client page reads `session_id` from the URL and calls `POST /api/payments/confirm`. That route uses `verifyToken` and `requireRole('customer')`, because it is our own browser calling us with our own cookie.
- The cancel URL changes nothing in our database. The payment stays `initiated`, and the customer can try again while the hold lasts.
- The `session_id` in the URL is only a **lookup key**, not proof. Our server finds the payment by `stripeSessionId` **and** `customerId`, then asks Stripe.

## Stripe test card

`4242 4242 4242 4242`, any future expiry, any 3-digit CVC, any postal code. Test mode uses `sk_test_` keys only.

## বুঝে নিন

- Booking-এর টাকা কে ঠিক করে: browser, না server?
- `session_id` URL-এ থাকে, তাহলে কেউ বানিয়ে পাঠালে কী হবে?
- Webhook না থাকলে customer ব্রাউজার বন্ধ করে দিলে কী হয়?
