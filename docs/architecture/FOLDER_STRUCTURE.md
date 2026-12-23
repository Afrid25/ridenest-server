# Folder Structure

Two folders, two public GitHub repositories. This `docs/` folder goes in the server repository.

```text
ridenest/
├── ridenest-client/
└── ridenest-server/
    └── docs/
```

## Server

```text
ridenest-server/
├── src/
│   ├── index.js              entry: imports express, mounts routes, exports app
│   ├── config/
│   │   ├── env.js            reads env, stops at startup if one is missing
│   │   └── db.js             one cached mongoose connection
│   ├── middleware/
│   │   ├── verifyToken.js
│   │   ├── requireRole.js
│   │   ├── validate.js
│   │   └── errorHandler.js
│   ├── models/               User, Vehicle, Booking, BookedDay, Payment
│   ├── modules/
│   │   ├── auth/             auth.routes.js, auth.controller.js, auth.service.js, auth.schema.js
│   │   ├── vehicles/         same four files
│   │   ├── bookings/
│   │   ├── payments/         plus sslcommerz.js (only file that calls the gateway)
│   │   ├── dashboard/
│   │   └── admin/
│   └── utils/                AppError.js, dates.js
├── scripts/                  seed.js, testDoubleBooking.js
├── docs/
├── .env.example
└── package.json              "type": "module"
```

`src/index.js` must import `express` and export the app. Vercel looks for the entry at that path.

## Client

```text
ridenest-client/
├── src/
│   ├── app/
│   │   ├── (public)/         page.js, vehicles/page.js, vehicles/[id]/page.js
│   │   ├── (auth)/           sign-in/page.js, sign-up/page.js
│   │   ├── dashboard/        layout.js, page.js, customer/, owner/, admin/
│   │   ├── layout.js, not-found.js, error.js, globals.css
│   ├── components/           ui/ (shadcn), layout/, vehicles/, bookings/, dashboard/
│   ├── context/AuthContext.js
│   ├── lib/                  api.js (fetch helper), schemas.js (Zod), format.js
│   └── proxy.js              redirects logged-out visitors away from /dashboard
├── .env.example
└── next.config.mjs
```

Next.js 16 renamed `middleware.js` to `proxy.js`. Most older tutorials still use the old name.

## Rules

- In each file: functions and logic at the top, JSX below.
- Only `lib/api.js` calls `fetch`. Only `sslcommerz.js` calls the gateway.
- Create a file when you need it. Do not create empty folders in advance.

## Setup commands (Git Bash)

From `C:\Users\HP\Desktop\Projects`:

```bash
mkdir ridenest && cd ridenest
npx create-next-app@latest ridenest-client --js --tailwind --eslint --app --src-dir --import-alias "@/*"
cd ridenest-client && npx shadcn@latest init && cd ..
mkdir ridenest-server && cd ridenest-server && npm init -y
npm install express mongoose zod bcrypt jsonwebtoken cookie-parser google-auth-library dotenv
```

Then set `"type": "module"` in the server's `package.json`. Choose JavaScript if shadcn asks.
