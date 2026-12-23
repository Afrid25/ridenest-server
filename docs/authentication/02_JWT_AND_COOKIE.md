# JWT and Cookie

This is also the topic of both teaching videos. Know this file best.

## The problem

HTTP forgets. Each request is new, so the server needs proof of who is asking.

## What a JWT is

Three parts joined with dots: `header.payload.signature`

| Part | Contains |
|---|---|
| Header | Algorithm (`HS256`) |
| Payload | `{ sub: userId, iat, exp }` |
| Signature | HMAC of header + payload, made with `JWT_SECRET` |

The payload is **encoded, not encrypted**. Anyone holding the token can read it, so never put secrets in it. Nobody can *change* it, because the signature would no longer match and only the server knows the secret.

## Creating it

```js
const token = jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, {
  algorithm: 'HS256',
  expiresIn: '1d',
});

res.cookie('token', token, {
  httpOnly: true,                                  // JavaScript cannot read it
  secure: process.env.NODE_ENV === 'production',   // HTTPS only
  sameSite: 'lax',                                 // not sent with cross-site POST
  path: '/',
  maxAge: 24 * 60 * 60 * 1000,                     // same 1 day as the token
});
```

## Life of the token

1. Login succeeds; server sends `Set-Cookie`.
2. Browser stores it and attaches it to every `/api` request by itself.
3. `verifyToken` checks it on each private request.
4. Logout calls `res.clearCookie('token', ...)` with the same `path`, `secure` and `sameSite`.

## Where to store the token (README answer)

| Place | Problem |
|---|---|
| localStorage | Any script on the page can read it. One XSS bug and the token is stolen |
| **HttpOnly cookie (chosen)** | JavaScript cannot read it. The browser sends it automatically, so CSRF must be handled |

**CSRF** means another website makes your browser send a request with your cookie. `SameSite=Lax` stops the cookie from going with cross-site POST, PATCH and DELETE. So a GET route must never change data.

HttpOnly does not make XSS harmless. A malicious script could still send requests while the page is open; it just cannot steal the token.

**Why not `Strict`?** After payment the customer arrives from SSLCommerz, another site. `Strict` would withhold the cookie on that navigation and the user would look logged out.

## Honest limitation

Logout deletes the cookie, but a copied token would still work until it expires. A one-day expiry limits this. A real product would use short access tokens with refresh tokens. Blocking a user works immediately, because we read the status from the database each time.

## Common mistakes

- `JWT_SECRET` in client code or on GitHub.
- `jwt.decode()` instead of `jwt.verify()`. Decode does **not** check the signature.
- Different options in `clearCookie`, so logout does nothing.
- `secure: true` always, then testing over plain HTTP.

## বুঝে নিন

JWT হলো মেলার হাতের ব্যান্ডের মতো। গেটে একবার টিকিট দেখিয়ে ব্যান্ড পেলেন, এরপর প্রতিটা রাইডে শুধু ব্যান্ড দেখালেই হয়। ব্যান্ডের লেখা সবাই পড়তে পারে, কিন্তু নকল করতে পারে না, কারণ বিশেষ সিলটা শুধু কর্তৃপক্ষের কাছে আছে।

- কেউ payload-এর `sub` বদলে admin-এর id বসালে কী হবে?
- `JWT_SECRET` ফাঁস হলে কী হবে, তখন কী করবেন?
- Token-এর ভেতরে role রাখিনি কেন?
