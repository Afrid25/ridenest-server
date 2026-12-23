# Vehicle API

Logic: `vehicles/`

| Method | Path | Access |
|---|---|---|
| GET | `/api/vehicles` | Public |
| GET | `/api/vehicles/mine` | Owner |
| GET | `/api/vehicles/:id` | Public |
| GET | `/api/vehicles/:id/booked-days` | Public |
| POST | `/api/vehicles` | Owner |
| PATCH | `/api/vehicles/:id` | Owner of the vehicle |
| DELETE | `/api/vehicles/:id` | Owner of the vehicle |

Register `/mine` **before** `/:id`, or Express treats "mine" as an ID.

## GET /

| Query | Values | Default |
|---|---|---|
| search | up to 50 characters; title, brand, location | |
| category | `car`, `bike` | |
| minPrice, maxPrice | whole numbers, 0 or more | |
| sort | `latest`, `price_asc`, `price_desc` | `latest` |
| page | 1 or more | 1 |
| limit | 1 to 24 | 12 |

**200** list with `meta` · **400** invalid query

## GET /:id

**200** vehicle with owner `{ name, avatarUrl }` (no email) · **404**

The edit page cannot load a hidden vehicle from here; it finds it in `/mine`.

## GET /:id/booked-days

**200** `["2026-12-24", "2026-12-25"]`, from today onward, without expired holds. No customer information.

## POST /

```json
{
  "category": "car", "title": "Toyota Axio 2018", "brand": "Toyota",
  "location": "Chattogram", "description": "Clean family car", "year": 2018,
  "images": ["https://images.unsplash.com/photo-..."],
  "pricePerDay": 3500, "rentalModes": ["self_drive", "with_driver"]
}
```
**201** vehicle · **400** invalid, or a bike with `with_driver`

## PATCH /:id

Any fields above except `category`, plus `status` (`published`, `hidden`).
**200** · **400** · **404** not found or not yours

## DELETE /:id

**200** · **404** · **409** has active bookings
