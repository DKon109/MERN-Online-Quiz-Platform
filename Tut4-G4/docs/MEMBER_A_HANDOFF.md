# Member A handoff (Auth & security)

> Template — **Member A: replace this section with your name / branch / last update date.**

## 1) What I own

- JWT issuance and payload shape (`id`, `role`, …)
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Password hashing, auth middleware alignment with the rest of the app
- Login rate limiting (coordination with `server.js`)
- Frontend: `Login`, `Register`, `AuthContext`, guest/protected behaviour

## 2) What is done on `Tut4-G4` (checklist)

- [ ] Register works end-to-end
- [ ] Login works; token stored as agreed (e.g. `localStorage.token`)
- [ ] `/api/auth/me` returns user consistent with `AdminRoute` / `ProtectedRoute`
- [ ] JWT payload documented in [`API_CONTRACT.md`](./API_CONTRACT.md)

## 3) What others should know

- Payload fields for `req.user` after `requireAuth`: …
- Any breaking changes since last merge: …

## 4) Open items / blockers

- …
