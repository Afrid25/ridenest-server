# Pages

| URL | Access | API used | Purpose |
|---|---|---|---|
| `/` | Public | `GET /vehicles?limit=6` | Hero, category links, latest vehicles |
| `/vehicles` | Public | `GET /vehicles` | Search, filter, sort, pagination |
| `/vehicles/[id]` | Public | `GET /vehicles/:id`, `/booked-days` | Details and booking form |
| `/sign-in`, `/sign-up` | Logged out | `/auth/*` | Email and Google |
| `/dashboard` | Logged in | `GET /auth/me` | Redirects to the role's own dashboard |
| `/dashboard/customer` | Customer | `/dashboard/stats` | Stats and recent bookings |
| `/dashboard/customer/bookings` | Customer | `/bookings/mine` | History, pay, edit, cancel, delete |
| `/dashboard/customer/bookings/[id]` | Customer | `/bookings/:id` | Details; landing page after payment |
| `/dashboard/owner` | Owner | `/dashboard/stats` | Stats |
| `/dashboard/owner/vehicles` | Owner | `/vehicles/mine` | List, edit, delete |
| `/dashboard/owner/vehicles/new`, `/[id]/edit` | Owner | `POST`, `PATCH /vehicles` | Same form component |
| `/dashboard/owner/requests` | Owner | `/bookings/requests` | Approve, reject, complete |
| `/dashboard/admin` | Admin | `/dashboard/stats` | Platform stats |
| `/dashboard/admin/users` | Admin | `/admin/users` | Role and block |
| `/dashboard/admin/bookings` | Admin | `/admin/bookings` | All bookings |
| `/dashboard/admin/payments` | Admin | `/admin/payments` | All payments, mark refunded |

## Dashboard menu

One sidebar component, three menu arrays. The menu is chosen by `user.role`. Hiding a menu item is only convenience; the API is what blocks access.

## Forms

React Hook Form + Zod. Each form shows a message under the wrong field, disables the button while sending, and shows the server's message if the request fails.
