# Member A handoff (Auth & security)

> **Member A:** Ryoji Kondo (rkon0071@uni.sydney.edu.au) / branches: `feature/auth-memberA`, `feature/darkmode-memberA` (both merged into `main`) / last update: 2026-05-11

## 1) What I own

- JWT issuance and payload shape: `{ id, username, role }`, signed with `JWT_SECRET`, 7-day expiry
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- Password hashing via bcrypt (salt rounds = 10), pre-save Mongoose hook in `User.js`
- `auth.middleware.js` (Bearer-token verification, populates `req.user`) and `admin.middleware.js` (`role === "admin"` guard)
- Login rate limiting (`express-rate-limit`, 10 attempts / 15 min) wired in `server.js`
- Frontend: `Login.jsx`, `Register.jsx`, `AuthContext.jsx`, `ProtectedRoute.jsx`, `AdminRoute.jsx`, `GuestOnlyRoute.jsx`, `Navbar.jsx`
- Dark-mode infrastructure: `ThemeContext.jsx` + CSS variable tokens in `index.css` (shared with the rest of the team)

## 2) What is done on `Tut4-G4` (checklist)

- [x] Register works end-to-end (Zod validation BE+FE, duplicate-username check, returns `{ token, user }`)
- [x] Login works; token stored as `localStorage.token`, attached to every request via `apiFetch` as `Authorization: Bearer <token>`
- [x] `/api/auth/me` returns the current user, used by `AuthContext` on mount to hydrate state — consistent with `AdminRoute` / `ProtectedRoute` guards
- [x] JWT payload documented in [`API_CONTRACT.md`](./API_CONTRACT.md)
- [x] Login rate limiting active on `/api/auth/login` (returns enveloped 429 on overflow)
- [x] Dark-mode toggle (`ThemeContext`) persisted in `localStorage`, applied via `<html data-theme="...">`
- [x] Reusable form classes (`.form` / `.field` / `.error-message`) available for Member B/C forms
- [x] Styled `NotFound.jsx` and route guards (`Protected` / `Admin` / `GuestOnly`)

## 3) What others should know

- **`req.user` shape after `requireAuth`**: `{ id, username, role }` — exactly the JWT payload. Use `req.user.id` (string) when querying `User.findById` or attaching `Score.userId`.
- **Auth response envelope**: every endpoint goes through `sendSuccess` / `sendError` (see `utils/envelope.js`). Don't return raw objects.
- **Frontend API client**: use `apiFetch(path, options)` from `api/api.js` — it auto-attaches the bearer token, unwraps the envelope, and throws on `success: false`. Don't call `fetch()` directly.
- **Admin role**: there is **no admin signup flow**. To create one, manually set `role: "admin"` in MongoDB. Member C may want to add an admin-seed script.
- **CSS tokens**: use the variables in `index.css` (`var(--bg)`, `var(--surface)`, `var(--text)`, `var(--border)`, `var(--link)` …) so dark mode applies automatically. Don't hard-code colours. The root also sets `color-scheme` so native form controls (number-input spinners, scrollbars, date pickers) follow the active theme — no extra work needed when you add a `<input type="number">` or similar.
- **Form pattern**: two markup shapes are both styled correctly — `<div className="field"><label>…</label><input/></div>` (used by Login/Register) and `<label className="field"><span>…</span><input/></label>` (used by the Admin Question Manager). Pick whichever fits your form; labels in both shapes will render with the themed text colour.
- **No breaking changes** to the auth contract since PR #3 / PR #4 were merged.

## 4) Open items / blockers

- README on `main` still has unresolved merge-conflict markers — flagged for Member D to fix.
- Folder rename `jay/` → `Tut4-G4/`: my local `.env` was preserved manually; please make sure no one is still pointing at `jay/` paths.
- Admin-user creation flow is unspecified — current workaround is a manual MongoDB edit. Defer to Member C.
- No blockers on my side; ready for integration testing.
