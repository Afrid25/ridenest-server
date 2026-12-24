# Requirements

Every mandatory item from the hiring brief, and where RideNest covers it. Tick a row only after testing it on the **live** site.

## Roles

| Role | Can do |
|---|---|
| Customer | Browse, book, pay, edit dates before paying, cancel, see own history |
| Owner | Manage own vehicles, approve or reject paid bookings, mark them completed |
| Admin | See all users, bookings and payments, change roles, block users, record refunds |

## Traceability

| # | Brief requirement | RideNest feature | Doc | Done |
|---|---|---|---|---|
| 1.1 | 2 to 3 roles with different permissions | Customer, Owner, Admin | `authentication/04` | [ ] |
| 1.2 | Each role lands on its own dashboard | `/dashboard` redirects by role | `frontend/PAGES.md` | [ ] |
| 1.3 | Real stats from the database | Aggregations per role | `dashboards/STATS.md` | [ ] |
| 1.4 | Admin views users, changes role, blocks | User management | `dashboards/ADMIN_MANAGEMENT.md` | [ ] |
| 2.1 | Email/password register and login | bcrypt hash | `authentication/01` | [ ] |
| 2.2 | Google login | ID token verified on server | `authentication/03` | [ ] |
| 2.3 | JWT issued and verified on every private API | `verifyToken` | `authentication/02`, `04` | [ ] |
| 2.4 | Role middleware | `requireRole` | `authentication/04` | [ ] |
| 2.5 | Private routes, redirect back after login | `proxy.js` and `?redirect=` | `authentication/05` | [ ] |
| 2.6 | Secrets in env; README explains token storage | HttpOnly cookie | `authentication/02` | [ ] |
| 3.1 | Full CRUD on two collections | Vehicles and Bookings | `vehicles/CRUD`, `bookings/01` | [ ] |
| 3.2 | Ownership checked on the server | Owner ID inside the query | `vehicles/CRUD` | [ ] |
| 3.3 | Server-side search, filter, sort, pagination | `GET /api/vehicles` | `vehicles/SEARCH...` | [ ] |
| 3.4 | Validation on client and server | Zod on both sides | `api/CONVENTIONS.md` | [ ] |
| 4.1 | Browse, details, book, pay, save | Full flow | `bookings/`, `payments/` | [ ] |
| 4.2 | Gateway payment verified on the server | Stripe session retrieved by the server | `payments/02` | [ ] |
| 4.3 | Status flow by the right role | Status table | `bookings/01` | [ ] |
| 4.4 | One business rule enforced on the server | No double booking | `bookings/02` | [ ] |
| 4.5 | User history with payment status; admin sees all payments | Dashboards | `dashboards/` | [ ] |
| 5.1 | Responsive; loading, empty, error states | All pages | `frontend/THEME_AND_STATES.md` | [ ] |
| 5.2 | Both live; reload of a private route works | Vercel | `deployment/DEPLOY.md` | [ ] |
| 5.3 | Public repos with real commit history | Small commits | `planning/ROADMAP.md` | [ ] |
| 5.4 | README with every listed item | Project README | `deployment/DEPLOY.md` | [ ] |
| T2 | Two teaching videos, 8 to 12 minutes each | JWT | `teaching/JWT_VIDEOS.md` | [ ] |

**Easy to miss:** full CRUD on Bookings includes *update* and *delete*. Creating and cancelling is not enough. See "Edit" and "Delete" in `bookings/01_RULES_AND_STATUS.md`.

## Out of scope for this version

Hourly rental, forgot password, email sending, image file upload, reviews, automatic refunds, admin editing of vehicles. Consider these only after every row above is ticked.
