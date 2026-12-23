# Google Login

## Flow

```text
Google button -> Google popup -> ID token (credential) in the browser
   -> POST /api/auth/google { credential, role? }
   -> server verifies the token with Google's library
   -> find or create the user -> OUR JWT in OUR cookie
```

Google only proves the email. After that, a Google user and a password user have the same kind of session.

## Server steps

```js
const ticket = await googleClient.verifyIdToken({
  idToken: credential,
  audience: process.env.GOOGLE_CLIENT_ID,
});
const { sub, email, email_verified, name, picture } = ticket.getPayload();
```

1. Verification fails: 401. `email_verified` is false: 401.
2. User with this `googleId` exists: log in.
3. Email belongs to a password account: **409** "Please log in with your password".
4. Otherwise create a user. `role` may be `customer` or `owner`, default `customer`. It is used only at creation, so nobody changes role by logging in again.
5. Blocked users get 403.

`audience` matters. Without it, a Google token issued for a *different* website would be accepted here.

## Why step 3 does not link the accounts

We do not verify emails at registration. Someone could register with *your* email and their own password. If we linked your Google login to that account, you would both be using it. Refusing is simple and safe.

## Setup

1. Google Cloud Console: create an OAuth client ID, type "Web application".
2. Authorized JavaScript origins: `http://localhost:3000` and the live client URL, without a trailing slash.
3. The **same** client ID goes in the server's `GOOGLE_CLIENT_ID` and the client's `NEXT_PUBLIC_GOOGLE_CLIENT_ID`. It is public. The client secret is not needed in this flow.
4. Load `https://accounts.google.com/gsi/client` with `next/script` and render the button.

If the button works locally but not live, the live origin is usually missing in step 2.

## বুঝে নিন

Google এখানে পাসপোর্ট অফিসের মতো: পরিচয় নিশ্চিত করে, কিন্তু আমাদের ভবনে ঢোকার ব্যান্ড (JWT) আমরাই দিই।

- Browser থেকে শুধু email পাঠিয়ে login করালে কী বিপদ হতো?
- Google-এর token সরাসরি session হিসেবে ব্যবহার করি না কেন?
