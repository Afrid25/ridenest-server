# Admin Management

Every route under `/api/admin` uses `verifyToken` and `requireRole('admin')`. Set it once for the whole router so no route is forgotten:

```js
router.use(verifyToken, requireRole('admin'));
```

## Users

| Action | Rules |
|---|---|
| List | Search by name or email, filter by role and status, paginated |
| Change role | Not your own. An owner who still has vehicles cannot be changed (409) |
| Block | Not yourself. If the user is an owner, their published vehicles become `hidden` |
| Unblock | Vehicles stay hidden; the owner publishes them again |

"Not yourself" prevents the last admin from locking everyone out.

Blocking works on the user's **next request**, because `verifyToken` reads the status from the database. If only the token were checked, a blocked user could continue for up to a day.

Existing bookings of a blocked user do not change. The admin handles them case by case.

## Bookings

Read only: filter by status, paginated. The admin does not approve bookings; that is the owner's job.

## Payments

List with customer, booking, `tranId`, amount, status and date. Filter by status. One action: `refund_due` to `refunded`, which also updates the booking's `paymentStatus` when that was `refund_due`.

## UI

Ask for confirmation before blocking or changing a role. Disable the buttons on the admin's own row, with a short reason.

## বুঝে নিন

- একজন user-এর কাছে valid token আছে, এখন admin তাকে block করল। কী হবে, এবং কেন?
- Admin নিজেকে block করতে পারে না কেন?
