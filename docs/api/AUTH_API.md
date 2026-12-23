# Auth API

Logic: `authentication/`

| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| POST | `/api/auth/google` | Public |
| POST | `/api/auth/logout` | Public |
| GET | `/api/auth/me` | Logged in |

**User object** in responses: `{ id, name, email, avatarUrl, role, status }`. Never `passwordHash` or `googleId`.

## POST /register

```json
{ "name": "Rahim", "email": "rahim@example.com", "password": "secret123", "role": "customer" }
```
`role`: `customer` or `owner`. Password: 8 to 64 characters.
**201** user, sets cookie · **400** invalid or `role: admin` · **409** email already used

## POST /login

```json
{ "email": "rahim@example.com", "password": "secret123" }
```
**200** user, sets cookie · **401** "Invalid email or password" · **403** blocked

## POST /google

```json
{ "credential": "<Google ID token>", "role": "owner" }
```
`role` is optional and used only for a new account.
**200** user, sets cookie · **401** invalid token · **403** blocked · **409** email has a password account

## POST /logout

**200**, clears the cookie. Works without login too.

## GET /me

**200** user · **401** not logged in · **403** blocked
