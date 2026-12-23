# Database Schemas

All collections use Mongoose `timestamps: true`. Money is a whole number of **BDT**. Rental dates are strings, `'YYYY-MM-DD'`, so time zones cannot move them by a day.

```text
users 1---* vehicles 1---* bookings 1---* payments
                      \        |
                       \---* bookedDays   (one record per vehicle per day)
```

## users

| Field | Type | Rule |
|---|---|---|
| name | String | required, 2 to 60 characters |
| email | String | required, unique, trimmed, lowercase |
| passwordHash | String | `select: false`; missing for Google accounts |
| googleId | String | missing for password accounts |
| avatarUrl | String | optional |
| role | String | `customer`, `owner`, `admin`; default `customer` |
| status | String | `active`, `blocked`; default `active` |

`select: false` means a normal query never returns the hash. Login asks for it with `.select('+passwordHash')`.

## vehicles

| Field | Type | Rule |
|---|---|---|
| ownerId | ObjectId → users | from `req.user`, never from the body |
| category | String | `car` or `bike` |
| title, brand, location | String | required |
| description | String | up to 1000 characters |
| year | Number | 1990 to next year |
| images | [String] | 1 to 5 HTTPS URLs from allowed hosts |
| pricePerDay | Number | whole number, 100 to 15000 |
| rentalModes | [String] | car: `self_drive` and/or `with_driver`; bike: only `self_drive` |
| status | String | `published` or `hidden` |

The highest booking is 15000 × 30 days = 450000 BDT, below the SSLCommerz limit of 500000 per transaction.

## bookings

| Field | Type | Rule |
|---|---|---|
| vehicleId, ownerId, customerId | ObjectId | `ownerId` copied from the vehicle |
| vehicleSnapshot | Object | `{ title, image, pricePerDay }` at booking time |
| rentalMode | String | must exist in the vehicle's `rentalModes` |
| startDate, endDate | String | both days included |
| totalDays | Number | calculated by the server, 1 to 30 |
| total | Number | `totalDays × pricePerDay`, calculated by the server |
| status | String | `pending`, `paid`, `approved`, `completed`, `rejected`, `cancelled`, `expired` |
| paymentStatus | String | `unpaid`, `paid`, `refund_due`, `refunded` |
| holdExpiresAt | Date | creation time + 30 minutes |

## bookedDays

The lock that prevents double booking. See `bookings/02_DOUBLE_BOOKING.md`.

| Field | Type | Rule |
|---|---|---|
| vehicleId | ObjectId | unique **together with** `date` |
| date | String | one day |
| bookingId | ObjectId | which booking holds the day |
| expiresAt | Date | set while unpaid, **removed** once paid |

## payments

One record per payment attempt, so one booking can have several.

| Field | Type | Rule |
|---|---|---|
| bookingId, customerId | ObjectId | |
| tranId | String | unique, made by us, up to 30 characters |
| valId | String | from SSLCommerz |
| amount, currency | Number, String | copied from the booking; `BDT` |
| method | String | for example the card type, from the validation response |
| status | String | `initiated`, `paid`, `failed`, `cancelled`, `refund_due`, `refunded` |
| paidAt | Date | |

Never store card numbers. SSLCommerz collects those on its own page.
