# Theme and UI States

## Theme

| Token | Value | Use |
|---|---|---|
| Ink | `#101827` | Text, navbar, footer |
| Primary | `#2563EB` | Main button, active link, focus ring. Nothing else |
| Surface | `#FFFFFF` | Cards |
| Background | `#F6F7F9` | Page |
| Border | `#E2E6EC` | Lines instead of heavy shadows |
| Success / Warning / Danger | `#15803D` / `#B45309` / `#B91C1C` | Status badges only |

Put them in `globals.css` as CSS variables. Use one font with two weights. No gradients or glass. The vehicle photo is the strongest element of a card, then price, then location.

## Status badges

| Colour | Statuses |
|---|---|
| Warning | `pending`, `refund_due` |
| Primary | `paid` |
| Success | `approved`, `completed` |
| Danger | `rejected`, `failed` |
| Grey | `cancelled`, `expired`, `refunded` |

Always show the word, not only the colour. For `paid`, show the customer "Paid, waiting for owner".

## Four states of every data page

| State | Show |
|---|---|
| Loading | Skeleton with the same shape as the content |
| Empty | What is missing and one action ("No bookings yet. Browse vehicles") |
| Error | Short message and a "Try again" button |
| Success | The data |

## Responsive check

360px, 768px, 1280px. Tables become cards on mobile, filters open in a sheet, the sidebar becomes a drawer. No horizontal scroll.
