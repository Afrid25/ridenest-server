# Teaching Videos: JWT

Each video: 8 to 12 minutes, in Bangla, code and terms in English, screen + clear voice, facecam strongly encouraged. Aim for about 10 minutes. Record on the finished project.

## Video 1: Theory

| Time | Part | Show |
|---|---|---|
| 0:00 | Hook: "Login করার পর server কীভাবে বোঝে আপনি কে?" | RideNest dashboard |
| 0:45 | Problem: HTTP forgets | Drawing of two requests |
| 2:00 | Analogy: মেলার হাতের ব্যান্ড | Simple drawing |
| 3:15 | Header, payload, signature | A token made **for the video** on jwt.io |
| 5:00 | Change the payload, signature becomes invalid | Same page |
| 6:00 | Why it matters: without it anyone can say "I am admin" | |
| 7:00 | In RideNest: login, cookie, middleware | Flow diagram, then DevTools, Application, Cookies |
| 8:45 | localStorage or HttpOnly cookie | Two-column slide |
| 9:45 | Recap in three sentences, one question for the viewer | |

## Video 2: Live coding

Start from a small separate practice file, not from an empty RideNest. At the end, show the same code in RideNest.

| Time | Part |
|---|---|
| 0:00 | Recap and what we will build |
| 0:45 | `/login`: `jwt.sign` and the cookie. Explain each option |
| 3:30 | `verifyToken`: read the cookie, `jwt.verify`, `next()` |
| 6:00 | `requireRole('owner')`: a function that returns a function |
| 7:30 | Postman: no token 401, wrong role 403, correct 200 |
| 8:45 | Mistakes: `decode` instead of `verify`, forgotten `next()`, secret in code, no expiry |
| 10:00 | The same code inside RideNest, then recap |

Make one mistake on purpose (forget `next()`), let the request hang, and fix it. Beginners remember that, and it shows mentoring skill.

## Before recording

- [ ] Hide `.env`, real secrets, notifications, bookmarks
- [ ] Never paste a real token on a website
- [ ] VS Code font 18 or larger, browser zoom 125%
- [ ] 30-second OBS test: voice, screen and face are all recorded
- [ ] Rehearse once without recording

## After

- [ ] Watch once completely; length between 8 and 12 minutes
- [ ] YouTube **Unlisted** (not Private), open it in incognito
