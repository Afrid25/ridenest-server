# Protected Routes (Frontend)

The frontend guard gives a good experience. **Security is on the server.** Anyone can bypass a frontend check, so every private API also runs `verifyToken`.

## Layer 1: proxy.js

Runs before the page loads and only asks "is there a cookie?". It cannot judge the token, because `JWT_SECRET` stays on the Express server.

```js
import { NextResponse } from 'next/server';

export function proxy(request) {
  if (request.cookies.has('token')) return NextResponse.next();

  const { pathname, search } = request.nextUrl;
  const url = new URL('/sign-in', request.url);
  url.searchParams.set('redirect', pathname + search);
  return NextResponse.redirect(url);
}

export const config = { matcher: ['/dashboard/:path*'] };
```

This works only because the cookie belongs to the client's domain (decision D5).

## Layer 2: AuthContext and dashboard layout

`AuthContext` calls `GET /api/auth/me` once and holds `{ user, loading, setUser, logout }`.

| State | Dashboard shows |
|---|---|
| `loading` | Skeleton. **Do not redirect yet** |
| no user (401) | Redirect to `/sign-in?redirect=...` |
| wrong role for this page | Redirect to `/dashboard` |
| correct role | The page |

Redirecting during `loading` is the usual reason people are thrown out when they reload a private page.

## Redirect back after login

1. Visitor opens `/dashboard/customer/bookings`.
2. Goes to `/sign-in?redirect=%2Fdashboard%2Fcustomer%2Fbookings`.
3. After login, `router.replace(safeRedirect(value))`.

```js
const allowed = ['/dashboard', '/vehicles'];

export function safeRedirect(value) {
  try {
    const url = new URL(value || '/dashboard', window.location.origin);
    const sameSite = url.origin === window.location.origin;
    const known = allowed.some((p) => url.pathname === p || url.pathname.startsWith(`${p}/`));
    return sameSite && known ? url.pathname + url.search : '/dashboard';
  } catch {
    return '/dashboard';
  }
}
```

Without this check, `?redirect=https://evil.com` would send a user who just logged in to another site (an "open redirect"). Checking only the origin is not enough: `/.//evil.com` passes that test and becomes `//evil.com`, which is another site. That is why the path must also be on the allowed list. Pass the same value when moving between sign-in, sign-up and Google login. The "Book now" button for a logged-out visitor uses it too.

## বুঝে নিন

- `proxy.js` শুধু cookie আছে কিনা দেখে, তাহলে নকল cookie দিলে কী হবে?
- Reload করলে user হঠাৎ logout মনে হয় কেন, আর `loading` কীভাবে সেটা ঠেকায়?
