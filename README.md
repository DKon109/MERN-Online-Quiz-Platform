# MERN Online Quiz Platform

[![CI](https://github.com/DKon109/MERN-Online-Quiz-Platform/actions/workflows/ci.yml/badge.svg)](https://github.com/DKon109/MERN-Online-Quiz-Platform/actions/workflows/ci.yml)

A Kahoot-style, timed multiple-choice quiz platform built on the MERN stack — JWT authentication, per-question countdowns with a time-based score bonus, a player leaderboard and attempt history, and a full admin dashboard for question management.

## 🔗 Live Demo

**Try it now → https://mern-online-quiz-platform-1.onrender.com**

Register your own account, or sign in with the demo player:

| Field | Value |
|---|---|
| Email | `demo@quiz.app` |
| Password | `DemoPlay123` |

> ⚠️ Hosted on free tiers, so the API sleeps when idle — the **first request after a while can take ~50 seconds** to wake the server. Everything is fast after that.

| Home | Quiz (timed, Kahoot-style) | Admin dashboard |
|:---:|:---:|:---:|
| ![Home](docs/screenshots/home.png) | ![Quiz](docs/screenshots/quiz.png) | ![Admin](docs/screenshots/admin.png) |

## Features

- **Authentication** — register / login with JWT (7-day expiry) + bcrypt hashing; `player` and `admin` roles; route guards on both client and server
- **Timed questions** — each question carries its own admin-configurable countdown (5–120 s); answers lock in when the timer expires; remaining seconds convert into a score bonus
- **Quiz play** — randomized question selection with shuffled options, one-way step-through with per-question answer lock-in, retry-safe submission
- **History & leaderboard** — per-attempt answer breakdown (correct/incorrect, time remaining), sortable personal history, global leaderboard
- **Admin dashboard** — question CRUD, activate/deactivate, bulk JSON import with validation, server-side pagination and sorting
- **UI** — Kahoot-inspired design (vivid geometric background, four-colour answer blocks), dark mode, responsive layout

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite), React Router 6, React Hook Form + Zod, Context + `useReducer` |
| Backend | Node.js / Express, Mongoose (MongoDB), JWT + bcryptjs, Zod validation, express-rate-limit |
| Testing / CI | Node.js built-in test runner, GitHub Actions (unit tests + production build on every push/PR) |
| Hosting | Render (static site + web service), MongoDB Atlas |

## Repository Structure

```
backend/    Express API — controllers, models, middleware, validation, seed scripts, unit tests
frontend/   React SPA — components, context providers, route guards, API wrapper
docs/       Screenshots and project documentation
```

## Team & My Contribution

Built by a **team of four** for COMP5347 (Web Application Development) at the University of Sydney, then extended and deployed as a portfolio project. Development was split by subsystem; each member worked on their own feature branch (`feature/member-c-admin-system`, `jay`, `integration_helper` are still visible) and merged into main via **pull requests with cross-review** during the course. The repository preserves the full 103-commit history.

### My role — Ryoji Kondo ([@DKon109](https://github.com/DKon109)) · Authentication & Frontend Foundation

**44 of 103 commits** (authored as *George* / *Ryoji Kondo*).

**Backend (auth subsystem)**
- Auth API: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` — JWT issuing/verification + bcrypt hashing
- `auth` and `admin` Express middleware consumed by every protected route
- `User` model; `Question.timeLimit` schema design (5–120 s, default 30 s) that enables the timed-questions feature, documented in an API contract for the other members to build on

**Frontend (application foundation)**
- `AuthContext` (Context + `useReducer`) with **three-state session hydration** (`idle` / `authenticated` / `error`) — distinguishing "loading", "cached-but-unverified" and "logged out" so protected pages don't flicker to `/login` on refresh
- `api.js` fetch wrapper (token injection, envelope parsing) used by every feature
- Login / Register forms with React Hook Form + Zod validation
- All three route guards: `ProtectedRoute`, `AdminRoute`, `GuestOnlyRoute`
- Auth-aware Navbar, dark-mode system (`ThemeContext` + CSS variables), styled 404 page

**Post-course additions (solo)**
- Kahoot-style UI redesign, free-tier production deployment (Render + MongoDB Atlas), backend unit tests, GitHub Actions CI, and this README

The remaining subsystems — quiz gameplay & scoring, the admin dashboard, and leaderboard & history — were owned by the other three members.

## Testing & CI

```bash
cd backend && npm test
```

Unit tests (Node.js built-in test runner, no extra dependencies) cover the option shuffler, the API response envelope, and the quiz-submission validation schema (ObjectId format, answer range, duplicate detection, timer bounds).

[GitHub Actions](.github/workflows/ci.yml) runs the backend test suite and a frontend production build on every push and pull request.

## Getting Started (local)

**Prerequisites:** Node.js 22+, MongoDB (local instance or an Atlas cluster)

```bash
git clone https://github.com/DKon109/MERN-Online-Quiz-Platform.git
cd MERN-Online-Quiz-Platform
```

**Backend**

```bash
cd backend
cp .env.example .env        # set MONGO_URI, JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed:admin          # create the admin user
npm run seed:questions      # load sample questions (quiz needs >= 6 active)
npm run dev                 # http://localhost:5000 (use PORT=5001 if macOS AirPlay occupies 5000)
```

**Frontend**

```bash
cd frontend
cp .env.example .env        # VITE_API_URL must match the backend port
npm install
npm run dev                 # http://localhost:5173
```

## Deployment

The live instance runs entirely on free tiers:

- **Frontend** — Render Static Site (`frontend/`, build `npm install && npm run build`, publish `dist`, SPA rewrite `/* → /index.html`, env `VITE_API_URL`)
- **Backend** — Render Web Service (`backend/`, start `npm start`, env `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`)
- **Database** — MongoDB Atlas M0, seeded with the scripts above
