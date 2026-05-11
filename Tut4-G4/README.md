# COMP5347 Assignment 2 — MERN Quiz Game

## Prerequisites

- Node.js 18+
- MongoDB (local or hosted)

## Environment

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI`, `JWT_SECRET`.
2. Optionally copy `frontend/.env.example` to `frontend/.env` if the API is not on `http://localhost:5000/api`.

## Run

```bash
cd backend && npm install && npm run dev
```

```bash
cd frontend && npm install && npm run dev
```

- API: `http://localhost:5000` — health check: `GET /api/health`
- App: Vite default `http://localhost:5173`

## Project layout

Matches the unit’s suggested skeleton: `backend/` (Express + Mongoose), `frontend/` (React), `docs/individual-reflections/`.

## API prefix

All JSON routes are under `/api`:

- `/api/auth` — register, login, `me`
- `/api/quiz` — quiz session, submit, attempts, leaderboard (Member B)
- `/api/admin` — question CRUD + bulk import (Member C), requires admin JWT

Responses use `{ success: boolean, data?, error? }`.
