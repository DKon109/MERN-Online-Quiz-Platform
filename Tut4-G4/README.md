# COMP5347 Assignment 2 - MERN Quiz Game

## 🔗 Live Demo

**Try it now → https://mern-online-quiz-platform-1.onrender.com**

A Kahoot-style, timed multiple-choice quiz game. Register your own account, or sign in with the demo player below:

| Field | Value |
|---|---|
| Email | `demo@quiz.app` |
| Password | `DemoPlay123` |

> ⚠️ Hosted on free tiers, so the API sleeps when idle — the **first request after a while can take ~50 seconds** to wake the server. Everything is fast after that.

**Tech stack:** React (Vite) · React Router · Node.js / Express · MongoDB (Mongoose) · JWT auth · deployed on **Render** (frontend static site + backend web service) with **MongoDB Atlas**.

### Screenshots

| Home | Quiz (timed, Kahoot-style) | Admin dashboard |
|:---:|:---:|:---:|
| ![Home](docs/screenshots/home.png) | ![Quiz](docs/screenshots/quiz.png) | ![Admin](docs/screenshots/admin.png) |

<!-- Screenshots live in docs/screenshots/ and are captured from the live deployment. -->

---

## 1. Project Title

**MERN Quiz Game** is a full-stack quiz application built with MongoDB, Express, React, and Node.js. It supports player registration/login, authenticated quiz play, timed questions, score persistence, leaderboard/history views, and an admin dashboard for managing quiz questions.

The project is organised as:

- `frontend/` - React + Vite single-page application.
- `backend/` - Express API with Mongoose models and JWT authentication.
- `docs/` - assignment documents, sample bulk-import data, and individual reflections.

## 2. System Overview

The frontend communicates with the backend through JSON API routes under `/api`. The backend stores users, questions, and quiz attempts/results in MongoDB.

Main runtime features:

- **Authentication**: users can register, log in, and keep their session through a JWT stored by the frontend. The backend signs and verifies JWTs using `JWT_SECRET`.
- **Role-based access**: normal players can access quiz, leaderboard, and history pages. Admin users can access `/admin` and the protected admin API.
- **Quiz flow**: authenticated users request a quiz session, answer timed multiple-choice questions, submit answers, and receive a score.
- **Leaderboard and history**: quiz attempts are stored in the `Score` collection. Users can view their own past attempts, and the leaderboard lists top attempts.
- **Admin features**: admins can create, edit, delete, bulk import, and activate/deactivate questions.
- **Consistent API envelope**: backend responses use `{ success: boolean, data?, error? }` through `backend/utils/envelope.js`.

## 3. Architecture Diagram

```mermaid
flowchart LR
    Browser[User/Admin browser] --> Frontend[React frontend<br/>Vite SPA]
    Frontend -->|JSON fetch<br/>VITE_API_URL| Backend[Express backend<br/>/api routes]

    Backend --> Auth[JWT auth middleware<br/>requireAuth]
    Auth --> AdminGuard[Admin middleware<br/>requireAdmin]

    Backend --> AuthRoutes[Auth routes<br/>/api/auth]
    Backend --> QuizRoutes[Quiz/result routes<br/>/api/quiz]
    Backend --> AdminRoutes[Admin question routes<br/>/api/admin]

    AuthRoutes --> Mongo[(MongoDB)]
    QuizRoutes --> Mongo
    AdminRoutes --> Mongo

    Mongo --> Users[User model]
    Mongo --> Questions[Question model]
    Mongo --> Scores[Score model]
```

## 4. Approved Variation

The implemented variation is a **timed quiz system with admin-managed question availability**.

In the basic quiz system, a player would normally answer static questions and receive a simple correctness score. This variation improves the system by adding:

- `timeLimit` per question, stored on the `Question` model.
- A frontend timer that locks in an answer when time runs out.
- Server-side validation and clamping of `secondsRemaining`.
- A `timeBonus` added to the base score.
- Admin-controlled `active` status so unavailable questions do not appear in normal quiz sessions.

Code evidence:

- `backend/models/Question.js` defines `active` and `timeLimit`.
- `backend/controllers/quiz.controller.js` fetches only `{ active: true }` questions for `/api/quiz/session`.
- `backend/controllers/quiz.controller.js` rejects submissions containing inactive or invalid questions.
- `backend/models/Score.js` stores `baseScore`, `timeBonus`, final `score`, and answer details.
- `frontend/src/components/Quiz.jsx` runs the per-question timer and sends `secondsRemaining` to the backend.
- `frontend/src/pages/Admin.jsx` and related admin components allow admins to manage question status and timers.

This variation makes the quiz more interactive while preserving fairness: the backend recalculates correctness and clamps timing values instead of trusting the client completely.

## 5. Setup Instructions

### Prerequisites

- Node.js 18 or later
- npm
- MongoDB running locally or a hosted MongoDB URI

### Clone and enter the project

```bash
git clone https://github.sydney.edu.au/jkim0498/COMP5347_Assin2.git
cd COMP5347_Assin2/Tut4-G4
```

If the repository is already downloaded, open a terminal in:

```bash
Tut4-G4
```

### Install dependencies

```bash
cd backend
npm install
```

```bash
cd ../frontend
npm install
```

### Configure backend environment

Create `backend/.env` from `backend/.env.example` from the project root (`Tut4-G4`).

macOS/Linux:

```bash
cp backend/.env.example backend/.env
```

Windows PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
```

Edit `backend/.env` and set at least:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quiz-game
JWT_SECRET=replace-with-a-local-secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=Admin123456!
```

Optional frontend environment:

```bash
cp frontend/.env.example frontend/.env
```

Only change `frontend/.env` if the backend API is not running at `http://localhost:5000/api`.

### Seed demo data

From `backend/`, with MongoDB running and `.env` configured:

```bash
npm run seed:admin
npm run seed:questions
```

- `seed:admin` creates or updates an admin user using `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
- `seed:questions` inserts sample active questions only when there are fewer than 6 active questions.

### Start the application

Backend:

```bash
cd backend
npm run dev
```

Frontend:

```bash
cd frontend
npm run dev
```

Open the Vite URL shown in the terminal, normally:

```text
http://localhost:5173
```

Backend health check:

```text
GET http://localhost:5000/api/health
```

## 6. Environment Variables

### Backend variables

These variables are read by the backend code.

| Variable | Required | Used in | Purpose |
|---|---:|---|---|
| `PORT` | No | `backend/server.js` | API server port. Defaults to `5000`. |
| `MONGO_URI` | Yes for database use | `backend/config/db.js`, seed scripts | MongoDB connection string. |
| `JWT_SECRET` | Yes for auth | `auth.controller.js`, `auth.middleware.js` | Secret used to sign and verify JWTs. |
| `JWT_EXPIRES_IN` | No | `auth.controller.js` | JWT expiry value. Defaults to `1d` in code; example uses `7d`. |
| `CORS_ORIGIN` | No | `backend/server.js` | Allowed frontend origin. Defaults to `http://localhost:5173`. |
| `ADMIN_EMAIL` | No | `backend/scripts/seedAdmin.js` | Admin email used by `npm run seed:admin`. Defaults to `admin@example.com`. |
| `ADMIN_PASSWORD` | No | `backend/scripts/seedAdmin.js` | Admin password used by `npm run seed:admin`. Defaults to `Admin123456!`. |

### Frontend variables

| Variable | Required | Used in | Purpose |
|---|---:|---|---|
| `VITE_API_URL` | No | `frontend/src/api/api.js` | Backend API base URL. Defaults to `http://localhost:5000/api`. |

## 7. API Documentation

No Swagger/OpenAPI or Postman collection file is currently present in the repository. The API is documented below as a self-contained Markdown reference based on the implemented Express routes.

All normal success responses use:

```json
{
  "success": true,
  "data": {}
}
```

All normal error responses use:

```json
{
  "success": false,
  "error": "Error message"
}
```

Authenticated routes require:

```http
Authorization: Bearer <jwt-token>
```

### Auth API

| Method | Path | Purpose | Auth | Request body example | Success response example |
|---|---|---|---|---|---|
| `POST` | `/api/auth/register` | Register a player account. | Public | `{"username":"alice","email":"alice@example.com","password":"Password123"}` | `{"success":true,"data":{"token":"<jwt>","user":{"id":"...","username":"alice","email":"alice@example.com","role":"player"}}}` |
| `POST` | `/api/auth/login` | Log in as a player or admin. | Public | `{"email":"admin@example.com","password":"Admin123456!"}` | `{"success":true,"data":{"token":"<jwt>","user":{"id":"...","username":"admin","email":"admin@example.com","role":"admin"}}}` |
| `GET` | `/api/auth/me` | Return the current authenticated user. | Bearer token | None | `{"success":true,"data":{"user":{"_id":"...","username":"alice","email":"alice@example.com","role":"player"}}}` |

Notes:

- `/api/auth` is rate limited in `backend/server.js`.
- Passwords are hashed with bcrypt before storage.

### Quiz, leaderboard, and history API

| Method | Path | Purpose | Auth | Request body example | Success response example |
|---|---|---|---|---|---|
| `GET` | `/api/quiz/session` | Start/load a quiz session using active questions only. | Bearer token | None | `{"success":true,"data":{"count":6,"questions":[{"id":"...","text":"Question?","options":["A","B","C","D"],"timeLimit":30}]}}` |
| `POST` | `/api/quiz/submit` | Submit a completed quiz attempt. | Bearer token | `{"answers":[{"questionId":"...","selectedAnswer":1,"secondsRemaining":12}]}` | `{"success":true,"data":{"attemptId":"...","baseScore":4,"timeBonus":0.62,"score":4.62,"total":6,"answers":[],"attemptedAt":"2026-05-17T00:00:00.000Z"}}` |
| `GET` | `/api/quiz/attempts/me` | Get the current user's quiz history. | Bearer token | None | `{"success":true,"data":{"attempts":[{"attemptId":"...","baseScore":4,"timeBonus":0.62,"score":4.62,"total":6,"answers":[]}]}}` |
| `GET` | `/api/quiz/leaderboard` | Get top leaderboard attempts. | Bearer token | None | `{"success":true,"data":{"leaderboard":[{"attemptId":"...","username":"alice","score":4.62,"total":6,"attemptedAt":"2026-05-17T00:00:00.000Z"}]}}` |

Important quiz rules implemented by the backend:

- `/api/quiz/session` requires at least 6 active questions.
- A session returns at most 10 shuffled active questions.
- `correctIndex` is not sent to the frontend during quiz play.
- `/api/quiz/submit` rejects inactive/invalid questions and duplicate question IDs.
- `secondsRemaining` is clamped against the database question `timeLimit`.
- Final score is `baseScore + timeBonus`, rounded to 2 decimal places.

### Admin question API

All admin routes require a valid JWT for a user whose `role` is `admin`.

Question shape:

```json
{
  "text": "Which runtime does MERN use?",
  "options": ["Node.js", "Python", "PHP", "Java"],
  "correctIndex": 0,
  "timeLimit": 30,
  "active": true
}
```

| Method | Path | Purpose | Auth | Request body example | Success response example |
|---|---|---|---|---|---|
| `GET` | `/api/admin/questions` | List all questions, including inactive questions. | Admin bearer token | None | `{"success":true,"data":[{"_id":"...","text":"Question?","options":["A","B","C","D"],"correctIndex":0,"active":true,"timeLimit":30}]}` |
| `POST` | `/api/admin/questions` | Create one question. | Admin bearer token | Question shape above | `{"success":true,"data":{"_id":"...","text":"Which runtime does MERN use?","active":true}}` |
| `PATCH` | `/api/admin/questions/:id` | Update a question or change active status. | Admin bearer token | `{"active":false}` or any editable question fields | `{"success":true,"data":{"_id":"...","active":false}}` |
| `DELETE` | `/api/admin/questions/:id` | Delete a question. | Admin bearer token | None | `{"success":true,"data":{"_id":"...","text":"Deleted question"}}` |
| `POST` | `/api/admin/questions/bulk` | Bulk import questions from JSON. | Admin bearer token | `{"questions":[{"text":"Q?","options":["A","B","C","D"],"correctIndex":0,"timeLimit":30,"active":true}]}` | `{"success":true,"data":[{"_id":"...","text":"Q?"}]}` |

Validation rules from the code:

- `options` must contain exactly 4 values.
- `correctIndex` must be between `0` and `3`.
- `timeLimit` must be between `5` and `120` seconds.
- Bulk import requires a non-empty array, either as the request body itself or as `{ "questions": [...] }`.

## 8. Team Role Breakdown

Remote detected: `https://github.sydney.edu.au/jkim0498/COMP5347_Assin2.git`. Commit links below use that remote. If viewing outside GitHub Enterprise, run `git show <hash>` locally.

| Team member / role | Main responsibilities | Key files or subsystem | Key commits |
|---|---|---|---|
| Ryoji Kondo / George - Authentication, security, and route protection | User model, register/login/me controller, JWT auth, frontend auth context, protected/admin routes, theme and auth UI support. | `backend/controllers/auth.controller.js`, `backend/models/User.js`, `frontend/src/context/AuthContext.jsx`, `frontend/src/components/ProtectedRoute.jsx`, `frontend/src/components/AdminRoute.jsx` | [`778ea14`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/778ea14) Implement auth controller; [`6015128`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/6015128) Add AuthContext; [`cd921ca`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/cd921ca) Redesign routing with protected/admin routes; [`7a38594`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/7a38594) Add unified API response envelope. |
| Jaden Kim / Jaydk12 - Quiz play, scoring, leaderboard, and history | Quiz lifecycle, timed answer submission, score persistence, leaderboard, attempts/history UI. | `backend/controllers/quiz.controller.js`, `backend/models/Score.js`, `backend/validation/quizSubmit.schema.js`, `frontend/src/components/Quiz.jsx`, `Leaderboard.jsx`, `Attempts.jsx` | [`8b55b30`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/8b55b30) Member B handoff; [`83d6ddf`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/83d6ddf) memberB; [`9f326e6`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/9f326e6) Merge auth routing and resolve Home conflict. |
| Qiyun He - Admin question management | Admin CRUD APIs, admin dashboard, question form/table, JSON bulk import, responsive admin UI. | `backend/controllers/admin.controller.js`, `backend/routes/admin.routes.js`, `frontend/src/pages/Admin.jsx`, `frontend/src/api/adminApi.js`, `QuestionForm.jsx`, `QuestionTable.jsx`, `BulkImportPanel.jsx` | [`7956f45`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/7956f45) Implement admin question CRUD APIs; [`1bf9b32`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/1bf9b32) Add question model with time limit; [`10e5767`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/10e5767) Add question management dashboard; [`bf25771`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/bf25771) Add JSON file bulk import. |
| Yang Junkai / KJK-719 - Integration, robustness, documentation, admin integration, seed admin, and final cleanup | Integrated branches, consolidated project folder structure, added/verified admin seed setup, polished demo-facing UI lightly, cleaned README/docs conflicts, and supported final GitHub readiness. | `README.md`, `backend/scripts/seedAdmin.js`, `frontend/src/index.css`, `frontend/src/components/Navbar.jsx`, integration branch history | [`3ced79d`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/3ced79d) Integrate admin features and clean duplicate folders; [`841a871`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/841a871) Add admin seed script and clean project files; [`206178d`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/206178d) Refine UI and reorganise project files; [`ec4daf4`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/ec4daf4) Polish user-facing UI; [`6795629`](https://github.sydney.edu.au/jkim0498/COMP5347_Assin2/commit/6795629) Clean unresolved README merge markers. |

## 9. Testing and Demo Instructions

There is no dedicated automated test script in the current `package.json` files. For demo validation, use the following manual checklist.

### Basic run checklist

1. MongoDB is running.
2. `backend/.env` exists and has a valid `MONGO_URI` and `JWT_SECRET`.
3. Backend dependencies are installed.
4. Frontend dependencies are installed.
5. Run `npm run seed:admin`.
6. Run `npm run seed:questions` if the database has fewer than 6 active questions.
7. Start backend with `npm run dev`.
8. Start frontend with `npm run dev`.
9. Confirm `GET http://localhost:5000/api/health` returns `{ "success": true, "data": { "ok": true } }`.

### Normal user flow

1. Open `http://localhost:5173`.
2. Register a new user or log in as an existing player.
3. Open **Play** and start a quiz.
4. Answer questions before or after the timer runs down.
5. Submit the quiz and confirm the final score appears.
6. Open **Leaderboard** and confirm the attempt appears when it is a top score.
7. Open **History** and confirm the current user's past attempts are listed.

### Admin flow

Default seed admin credentials, unless changed in `backend/.env`:

```text
Email: admin@example.com
Password: Admin123456!
```

1. Run `npm run seed:admin` from `backend/`.
2. Log in using the admin credentials.
3. Open `/admin`.
4. Create a question with 4 options, a correct answer index, an active status, and a time limit.
5. Edit a question and confirm the table refreshes.
6. Deactivate a question and confirm it no longer appears in normal quiz sessions.
7. Test bulk import using `docs/bulk-import-test-data.json` or another JSON array with the same shape.

### Build check

The frontend can be production-built with:

```bash
cd frontend
npm run build
```

## 10. Known Issues / Limitations

- The current repository does not include an automated test suite or `npm test` script.
- The current repository does not include a Swagger/OpenAPI file or Postman collection; the API documentation is maintained manually in this README.
- A quiz cannot start unless there are at least 6 active questions. Use `npm run seed:questions` or create enough active questions as admin.
- The backend bulk import endpoint accepts JSON only. The frontend file upload reads a `.json` file in the browser and sends JSON to the API; it is not a multipart file upload endpoint.
- Auth rate limiting is applied to the `/api/auth` router in `backend/server.js`, so repeated auth-related requests may be rate limited during aggressive manual testing.
