# RideNest server — working rules

I (the user) am a learner and must explain every file in an interview. Keep code simple and readable.
Deadline: 24 Dec 2026, 11:59 PM.

## Source of truth
`docs/` is the source of truth. If code and docs disagree, fix whichever is wrong in the same commit.
Read only the docs needed for the current feature.

## Stack and layout
- JavaScript, ES modules, Express 5, Mongoose. Packages are already installed; add none.
- Route -> controller -> service. Controllers touch `req`/`res`; services never do.
- Entry is `src/index.js` (imports express, exports the app). No root `index.js`.
- Clear names, small functions. Create a file only when it is needed.

## Comments
- Short, natural Banglish. Say why, not what. 3 to 8 per file.

## Secrets
- Never print or commit secrets, and never ask the user to paste them. The user fills `.env` themselves.
- `.env.example` has names only.
- `config/env.js` requires only variables used by features built so far.

## Git
- Do not touch `../ridenest-client`.
- Commit only after the user says "ok". Conventional commits (`feat:`, `fix:`, `chore:` ...).

## Workflow per feature
Build -> test with real requests -> explain in Bangla (~10 lines) -> ask 3 interview questions -> suggest commits -> stop.
