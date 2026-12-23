# Middleware and Roles

## Three different questions

| Check | Question | Where | Error |
|---|---|---|---|
| Authentication | Who are you? | `verifyToken` | 401 |
| Role | Is your role allowed here? | `requireRole` | 403 |
| Ownership | Is this record yours? | Service, inside the query | 404 |

Most real bugs are in the third. An owner has the right *role* to edit vehicles, but not to edit *another owner's* vehicle.

## verifyToken

```js
export async function verifyToken(req, res, next) {
  const token = req.cookies.token;
  if (!token) throw new AppError(401, 'Please log in');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    throw new AppError(401, 'Session expired. Please log in again');
  }

  const user = await User.findById(payload.sub);
  if (!user) throw new AppError(401, 'Please log in');
  if (user.status === 'blocked') throw new AppError(403, 'Your account is blocked');

  req.user = user;
  next();
}
```

Express 5 passes errors from async functions to the error handler. In Express 4 this would need `try/catch` and `next(err)`.

## requireRole

```js
export const requireRole = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) throw new AppError(403, 'You do not have access');
  next();
};
```

It is a function that returns a middleware, so one function serves every role.

```js
router.post('/', verifyToken, requireRole('owner'), validate(vehicleSchema), createVehicle);
```

Order matters: `requireRole` needs `req.user`, which `verifyToken` creates.

## Permissions

| Action | Customer | Owner | Admin |
|---|---|---|---|
| Browse published vehicles | yes | yes | yes |
| Create, edit, delete a vehicle | no | own | no |
| Create, edit, pay, delete a booking | own | no | no |
| Cancel a booking | own | no | no |
| Approve, reject, complete | no | own vehicles | no |
| View bookings | own | own vehicles | all |
| View payments | through own bookings | through own bookings | all |
| Change role, block, record refund | no | no | yes |

Never trust `role`, `ownerId`, `customerId`, `total` or `status` from the request body.

## বুঝে নিন

হোটেলের উদাহরণ: রিসেপশন পরিচয় দেখে (authentication), "staff only" দরজা role দেখে, আর আপনার চাবি শুধু আপনার রুমই খোলে (ownership)।

- 401 আর 403-এর পার্থক্য কী?
- অন্যের record-এ 403 না দিয়ে 404 কেন?
- প্রতি request-এ database থেকে user আনার লাভ ও খরচ কী?
