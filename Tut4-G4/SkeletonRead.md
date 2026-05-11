# SkeletonRead — Project skeleton guide

This document describes the **initial folder and file layout** created for COMP5347 Assignment 2 (MERN quiz), and what each part is for. It follows the unit’s suggested repository skeleton; the frontend uses **Vite + React** instead of the brief’s `create-react-app` example.

---

## 1. Directory layout

```
Tut4-G4/
├── README.md                 # Short run instructions for submission
├── SkeletonRead.md           # This file — skeleton documentation
├── read.md                   # Team roles & plan (existing)
├── Assignment2.rtf           # Assignment spec (existing)
├── .gitignore
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js
│   ├── config/
│   │   └── db.js             # Mongoose connection
│   ├── utils/
│   │   └── envelope.js       # API wrapper { success, data?, error? }
│   ├── models/
│   │   ├── User.js
│   │   ├── Question.js
│   │   └── Score.js
│   ├── controllers/
│   │   ├── auth.controller.js
│   │   ├── quiz.controller.js
│   │   └── admin.controller.js
│   ├── routes/
│   │   ├── auth.routes.js
│   │   ├── quiz.routes.js
│   │   └── admin.routes.js
│   └── middleware/
│       ├── auth.middleware.js   # JWT Bearer verification
│       └── admin.middleware.js  # role === admin
├── frontend/
│   ├── package.json
│   ├── vite.config.js
│   ├── index.html
│   ├── .env.example
│   └── src/
│       ├── main.jsx
│       ├── App.jsx
│       ├── index.css
│       ├── api/
│       │   └── api.js        # fetch helper, Bearer token, VITE_API_URL
│       ├── pages/
│       │   ├── Home.jsx
│       │   └── Admin.jsx
│       └── components/
│           ├── Quiz.jsx
│           ├── Login.jsx
│           ├── Register.jsx
│           └── Leaderboard.jsx
└── docs/
    └── individual-reflections/
        ├── student1.md … student4.md   # Placeholders (final deliverable per course instructions, e.g. PDF)
```

---

## 2. Technology stack (as scaffolded)

| Area | Choice |
|------|--------|
| Backend | Node.js, Express, ES modules (`"type": "module"`), Mongoose |
| Auth (to implement) | JWT, bcryptjs (dependency included) |
| Validation | zod (included — intended for server and forms) |
| Other backend | cors, dotenv, express-rate-limit |
| Frontend | React 18, React Router 6, Vite 5 |
| Forms (to implement) | react-hook-form, @hookform/resolvers, zod |

---

## 3. Environment variables

**backend/.env** (copy from `.env.example` and edit)

- `PORT` — default `5000`
- `MONGO_URI` — MongoDB connection string (if unset, the server still starts but logs a DB warning)
- `JWT_SECRET`, `JWT_EXPIRES_IN` — used when Member A implements auth
- Optional: `CORS_ORIGIN` — default `http://localhost:5173`

**frontend/.env** (optional)

- `VITE_API_URL` — default `http://localhost:5000/api`

---

## 4. API routes (current skeleton)

Common prefix: **`/api`**. JSON responses should follow **`{ success: boolean, data?: any, error?: string }`**, using `sendSuccess` / `sendError` from `utils/envelope.js`.

**Draft request/response examples and team decisions:** see [`docs/API_CONTRACT.md`](docs/API_CONTRACT.md).

| Method | Path | Auth | Notes |
|--------|------|------|------|
| GET | `/api/health` | none | Health check |
| POST | `/api/auth/register` | none | Stub (Member A) |
| POST | `/api/auth/login` | none | Stub; entire `/api/auth` has login rate limit |
| GET | `/api/auth/me` | JWT | Stub |
| GET | `/api/quiz/session` | JWT | Stub (Member B — questions & shuffle) |
| POST | `/api/quiz/submit` | JWT | Stub; **submit-only** rate limit |
| GET | `/api/quiz/attempts/me` | JWT | Stub (Member B) |
| GET | `/api/quiz/leaderboard` | JWT | Stub (Member B) |
| GET/POST/PATCH/DELETE … | `/api/admin/...` | JWT + **admin** | Stub (Member C) |

**JWT:** `Authorization: Bearer <token>`. `auth.middleware.js` verifies the token and sets `req.user` to the payload. When implementing login, agree as a team how **`id` (or `_id`) and `role`** are encoded so `requireAdmin` works.

---

## 5. Mongoose models (summary)

- **User** — `username`, `email`, `passwordHash`, `role` (`player` | `admin`)
- **Question** — `text`, `options` (length 4), `correctIndex` (0–3), `active`; add fields for your approved variation
- **Score** — `userId`, `score`, `answers[]` with `questionId`, `selectedAnswer`, `isCorrect` (aligned with the assignment spec)

---

## 6. Team roles vs files (reference)

- **Member A:** `auth.controller.js`, JWT claims, coordination with login rate limiting; `Login` / `Register` (RHF + Zod)
- **Member B:** `quiz.controller.js`, `Question` / `Score` integration, shuffle, submit, leaderboard; `Quiz.jsx` + Context/useReducer
- **Member C:** `admin.controller.js`, admin routes, `Admin.jsx`
- **Member D:** consistent envelope, error handling, README/diagram/API docs, integration testing

---

## 7. Running locally

```bash
cd backend && npm install && cp .env.example .env   # edit .env
npm run dev
```

```bash
cd frontend && npm install && npm run dev
```

- API: `http://localhost:5000` — e.g. `GET http://localhost:5000/api/health`
- Web app: default `http://localhost:5173`

---

## 8. Deliberately unfinished (TODO)

- Real register/login/password hashing/token issuance
- Quiz session, submit, scoring, DB persistence, leaderboard queries
- Admin CRUD and bulk JSON import
- Frontend: dark mode (localStorage), quiz state, form validation
- Assignment README items: architecture diagram, Swagger/Postman, variation write-up, etc.

---

## 9. Submission notes

- The **canonical** doc required by the assignment is root **`README.md`**. This **`SkeletonRead.md`** is internal skeleton documentation; merge content into `README.md` when appropriate.
- For ZIP submission, follow course/Canvas instructions (e.g. **exclude `node_modules`**).
