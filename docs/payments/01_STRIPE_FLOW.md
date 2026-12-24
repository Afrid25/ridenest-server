# SSLCommerz Payment Flow

Sandbox only. No real money. Official docs: https://developer.sslcommerz.com/doc/v4/

```text
1 Customer clicks "Pay"
2 POST /api/payments/init { bookingId }              -> Express
3 Express creates a payment record (initiated)
4 Express asks SSLCommerz for a session              -> GatewayPageURL
5 Browser goes to GatewayPageURL, customer pays
6 SSLCommerz sends the browser to our success URL    -> Express
  SSLCommerz also calls our IPN URL (server to server)
7 Express asks the validation API: "is this real?"
8 Booking becomes paid
9 Express redirects the browser to the booking page  -> Next.js
```

## Starting a payment

1. The booking belongs to this customer, is `pending`, and its hold has not expired. Otherwise 409.
2. Create `tranId`: `RN` + timestamp + random characters, 30 characters at most.
3. Save a payment: `initiated`, amount = `booking.total`.
4. POST form data (`URLSearchParams`) to `https://sandbox.sslcommerz.com/gwprocess/v4/api.php`.
5. If `status` is `SUCCESS`, return `GatewayPageURL`. Otherwise mark the payment `failed` and answer 502.

| Field | Value |
|---|---|
| `store_id`, `store_passwd` | from env |
| `total_amount`, `currency` | `booking.total`, `BDT` (allowed: 10 to 500000) |
| `tran_id` | our `tranId` |
| `success_url`, `fail_url`, `cancel_url`, `ipn_url` | `${SERVER_URL}/api/payments/success` and so on |
| `product_name`, `product_category`, `product_profile` | vehicle title, `Vehicle rental`, `non-physical-goods` |
| `shipping_method` | `NO` |
| `cus_name`, `cus_email` | from the user |
| `cus_add1`, `cus_city`, `cus_postcode`, `cus_country`, `cus_phone` | demo values, for example `Dhaka`, `1207`, `Bangladesh` |

The store password never reaches the browser.

## Callback URLs

- They point to **Express** (`SERVER_URL`), not to Next.js.
- They arrive as form data. Add `express.urlencoded({ extended: false })`. The official page does not state the browser callback's HTTP method; expect POST, and log the first one to confirm.
- They must **not** use `verifyToken`. It is a cross-site POST, so our `SameSite=Lax` cookie is not included. Trust comes from the validation API instead.
- Answer with `res.redirect(303, ...)`, which turns the POST into a GET to `${CLIENT_URL}/dashboard/customer/bookings/:id`. Build the URL from *our* payment record, never from callback data.
- Fail and cancel callbacks only update a payment that is still `initiated`. They never touch the booking; the customer can try again while the hold lasts.

**IPN** (Instant Payment Notification) is a server-to-server message. It covers the customer who closes the browser after paying. It cannot reach `localhost`, so test it on the live server. Set the IPN URL in the merchant panel as well if the panel asks for it.

## Sandbox test card

VISA `4111111111111111`, CVV `111`, OTP `111111` or `123456`. The docs list expiry `12/26`, which ends this month. **For an interview in January, use a later date** such as `12/28` and test it beforehand.

## বুঝে নিন

- Booking-এর টাকা কে ঠিক করে: browser, না server?
- Callback route-এ `verifyToken` নেই কেন, তাহলে নিরাপদ কীভাবে?
- Success URL থাকতে IPN কেন লাগে?
