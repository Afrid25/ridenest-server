# Deployment

Client and server are two Vercel projects. Database: MongoDB Atlas. Deploy on **day one** with only the health route, then redeploy with every push.

## Environment variables

**Server** (`.env`)

| Name | Example | Note |
|---|---|---|
| `NODE_ENV` | `development` | Vercel sets `production` itself |
| `PORT` | `5000` | Local only |
| `CLIENT_URL` | `http://localhost:3000` | No slash at the end |
| `SERVER_URL` | `http://localhost:5000` | For payment callbacks |
| `MONGODB_URI` | Atlas string | Include the database name `/ridenest` |
| `JWT_SECRET` | long random text | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `GOOGLE_CLIENT_ID` | | |
| `SSLCZ_STORE_ID`, `SSLCZ_STORE_PASSWORD` | | Sandbox store |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | | Used by the seed script |

**Client** (`.env.local`)

| Name | Example |
|---|---|
| `API_URL` | `http://localhost:5000` |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | same as the server |

Anything starting with `NEXT_PUBLIC_` is visible to everyone. Commit `.env.example` with names only.

## Order

1. **Atlas:** create the cluster and user. Network access `0.0.0.0/0`, because Vercel's addresses change. Use a strong password.
2. **Server:** import the repo in Vercel, add variables, deploy, open `/api/health`.
3. **Client:** import, set `API_URL` to the live server, deploy.
4. Set the server's `CLIENT_URL` and `SERVER_URL` to the live URLs and **redeploy**. Variables apply only to new deployments.
5. Add the live client URL to Google's authorized origins.
6. Run the full checklist on the live site.

## Vercel and Express

- `src/index.js` imports `express` and has `export default app`. Call `app.listen()` only outside production.
- The app can start many times, so `config/db.js` keeps one shared connection promise, and a middleware runs `await connectDB()` before the routes.
- No background timers. That is why holds expire through a TTL index.
- Deployment Protection must not cover the production URL, or SSLCommerz cannot reach the callbacks.

## If it works locally but not live

| Problem | Look at |
|---|---|
| Login works, next request is 401 | Browser is calling the server URL directly instead of `/api` |
| `/api` gives 404 or HTML | `API_URL` missing when the client was built |
| Database timeout | Atlas network access |
| Payment returns to localhost | `SERVER_URL` or `CLIENT_URL` not updated |
| Google button missing | Authorized origins |

## README checklist (required by the brief)

- [ ] Problem and roles
- [ ] Features and tech stack
- [ ] Live client and server links
- [ ] Admin login, plus test logins for the other roles
- [ ] Where the token is stored and why (`authentication/02`)
- [ ] One design decision and why (D7)
- [ ] Setup steps and environment variable names
- [ ] Known limitations: manual refund, daily rental only, sandbox payment

The admin login is public, so use a password you use nowhere else.

## Before submitting

Open every link in an incognito window: client, server, both repos, both videos.
