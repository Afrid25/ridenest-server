# API Conventions

Base path: `/api`. JSON in and out, except SSLCommerz callbacks. Login state is in the `token` cookie.

## Response format

```json
{ "success": true, "data": { } }
```
```json
{ "success": true, "data": [ ], "meta": { "page": 1, "limit": 12, "total": 40, "totalPages": 4 } }
```
```json
{ "success": false, "message": "Validation failed", "errors": { "email": "Invalid email" } }
```

`errors` appears only for form validation.

## Status codes

| Code | Meaning here |
|---|---|
| 200 / 201 | Done / created |
| 400 | Wrong input |
| 401 | Not logged in |
| 403 | Logged in but not allowed, or blocked |
| 404 | Does not exist, or is not yours |
| 409 | Valid request, but conflicts with the current state (dates taken, wrong status) |
| 500 | Our bug. Log the details, show a general message |
| 502 | SSLCommerz did not answer correctly |

## Error handling

Services throw `new AppError(status, message)`. One `errorHandler`, registered **after** all routes and with four parameters `(err, req, res, next)`, handles everything:

| Error | Becomes |
|---|---|
| `AppError` | its status and message |
| `ZodError` | 400 with field errors |
| Mongoose `CastError` (bad ID) | 404 |
| Code `11000` not handled in a service | 409 |
| Anything else | 500, without a stack trace in the response |

## Validation

`validate(schema)` parses `req.body` and replaces it with the clean result. Unknown fields are dropped. In Express 5 `req.query` is read-only, so store a parsed query in `req.validatedQuery`.

The client has the same rules in `lib/schemas.js`. The repositories are separate, so change both.

## Endpoint index

| File | Endpoints |
|---|---|
| `AUTH_API.md` | register, login, google, logout, me |
| `VEHICLE_API.md` | listing and owner CRUD |
| `BOOKING_API.md` | booking life cycle |
| `PAYMENT_API.md` | start, callbacks, IPN |
| `ADMIN_API.md` | admin and stats |

Also `GET /api/health` returns `{ "success": true, "data": { "status": "ok" } }`.
