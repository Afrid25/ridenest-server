# System Architecture

```text
Browser
  |  https://ridenest-client.vercel.app/api/...   (cookie is first-party)
  v
Next.js client ---- rewrite /api/* ----> Express server ----> MongoDB Atlas
                                            |   ^
                       start + confirm      |   |  checkout page
                                            v   |
                                         Stripe
```

The browser never calls Express directly, with one exception: payment. Express creates a Stripe Checkout Session, and Stripe sends the customer's browser back to the Next.js booking page, which then asks Express to confirm. No Stripe callback reaches Express.

## The rewrite

`client/next.config.mjs`:

```js
const nextConfig = {
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${process.env.API_URL}/api/:path*` }];
  },
};
export default nextConfig;
```

`API_URL` must be set on Vercel **before** the build. Because the browser sees one origin, no CORS setup is needed.

## Path of one request

Example: an owner edits a vehicle with `PATCH /api/vehicles/123`.

1. **Route** matches the method and URL.
2. **verifyToken** reads the cookie, verifies the JWT, loads the user, stops blocked users.
3. **requireRole('owner')** checks the role.
4. **validate(schema)** checks the body with Zod.
5. **Controller** reads `req`, calls the service, sends the response.
6. **Service** applies business rules and talks to MongoDB.
7. **Error handler** turns any thrown error into one JSON format.

Each layer has one job. Controllers contain no business rules, and services never touch `req` or `res`.

## বুঝে নিন

Express-এর request অনেকটা অফিস ভবনে ঢোকার মতো: গেটে পরিচয়পত্র দেখা হয় (verifyToken), তারপর কোন ফ্লোরে যেতে পারবেন সেটা (requireRole), তারপর ফর্ম ঠিকভাবে পূরণ হয়েছে কিনা (validate), সবশেষে আসল কাজ (service)।

- Browser সরাসরি Express-কে call না করে Next.js-এর মাধ্যমে যায় কেন?
- Controller আর service আলাদা রাখার লাভ কী?
- CORS setup নেই কেন?
