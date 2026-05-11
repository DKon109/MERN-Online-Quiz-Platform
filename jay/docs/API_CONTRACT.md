# API contract (draft)

Team agreement for HTTP APIs in this repo. Update this file when routes or payloads change.

**Status:** Scaffold — request/response bodies below are **proposed**; replace `TODO` sections after implementation.

---

## Conventions

### Base URL

- Local default: `http://localhost:5000`
- API prefix: **`/api`**

### Response envelope (required by assignment)

All JSON responses:

```json
{
  "success": true,
  "data": {}
}
```

or on failure:

```json
{
  "success": false,
  "error": "Human-readable message"
}
```

Use `sendSuccess` / `sendError` in `backend/utils/envelope.js`.

### Authentication

- Header: `Authorization: Bearer <JWT>`
- **Team must agree** on JWT payload fields. Recommended for `req.user`:
  - `id` — MongoDB user `_id` as string
  - `role` — `"player"` | `"admin"`

---

## Health

| Method | Path          | Auth |
| ------ | ------------- | ---- |
| GET    | `/api/health` | No   |

**Success `data` (example):**

```json
{ "ok": true }
```

---

## Auth (`/api/auth`)

Login routes are rate-limited (see `server.js`).

| Method | Path                 | Auth |
| ------ | -------------------- | ---- |
| POST   | `/api/auth/register` | No   |
| POST   | `/api/auth/login`    | No   |
| GET    | `/api/auth/me`       | JWT  |

### `POST /api/auth/register`

**Request body (proposed — align with Member A + Zod):**

```json
{
  "username": "string",
  "email": "string",
  "password": "string"
}
```

**Success `data` (current Member B implementation):**

```json
{
  "user": { "id": "...", "username": "...", "email": "...", "role": "player" }
}
```

Or include `token` if the team returns JWT on register.

### `POST /api/auth/login`

**Request body (proposed):**

```json
{
  "email": "string",
  "password": "string"
}
```

**Success `data` (proposed):**

```json
{
  "token": "<JWT>",
  "user": { "id": "...", "username": "...", "email": "...", "role": "player" }
}
```

### `GET /api/auth/me`

**Success `data` (proposed):**

```json
{
  "user": { "id": "...", "username": "...", "email": "...", "role": "..." }
}
```

---

## Quiz (`/api/quiz`)

All routes require JWT unless noted.

`POST /api/quiz/submit` has an additional rate limit.

| Method | Path                    | Auth |
| ------ | ----------------------- | ---- |
| GET    | `/api/quiz/session`     | JWT  |
| POST   | `/api/quiz/submit`      | JWT  |
| GET    | `/api/quiz/attempts/me` | JWT  |
| GET    | `/api/quiz/leaderboard` | JWT  |

### `GET /api/quiz/session`

Returns a **new quiz attempt**: shuffled active questions (count 6–10 per assignment). **Do not** include `correctIndex` in the payload if the player must not see answers during the quiz.

**Success `data` (proposed):**

```json
{
  "count": 6,
  "questions": [
    {
      "id": "507f1f77bcf86cd799439011",
      "text": "Question text",
      "options": ["A", "B", "C", "D"],
      "timeLimit": 30
    }
  ]
}
```

**Variation (Timed questions):** each question payload includes `timeLimit` (seconds, 5–120, default 30). The frontend should run a per-question countdown using this value. The server uses these values when computing the timer bonus on submit.

### `POST /api/quiz/submit`

**Request body (proposed):**

```json
{
  "answers": [
    {
      "questionId": "507f1f77bcf86cd799439011",
      "selectedAnswer": 0
    }
  ]
}
```

Server computes `isCorrect` per item, total `score`, persists `Score`, returns summary.

Request body is validated with **Zod** (`backend/validation/quizSubmit.schema.js`). Invalid payloads return `400` with `error` containing a short message (often multiple issues joined with `"; "`).

**Success `data` (current Member B implementation):**

```json
{
  "attemptId": "...",
  "score": 7,
  "total": 8,
  "answers": [
    { "questionId": "...", "selectedAnswer": 2, "isCorrect": true }
  ],
  "attemptedAt": "2026-05-09T06:00:00.000Z"
}
```

_Add timer bonus or review payload if your approved variation requires it._

### `GET /api/quiz/attempts/me`

**Success `data` (current Member B implementation):**

```json
{
  "attempts": [
    {
      "attemptId": "...",
      "score": 7,
      "total": 8,
      "attemptedAt": "2026-05-05T12:00:00.000Z"
    }
  ]
}
```

Shape may include populated `question` snippets for history UI — team decision.

### `GET /api/quiz/leaderboard`

**Current policy (Member B implementation):** all attempts, sorted by `score DESC`, then earliest `attemptedAt`, top 20.

**Success `data` (current Member B implementation):**

```json
{
  "leaderboard": [
    {
      "attemptId": "...",
      "userId": "...",
      "username": "alice",
      "score": 10,
      "total": 10,
      "attemptedAt": "2026-05-09T06:00:00.000Z"
    }
  ]
}
```

---

## Admin (`/api/admin`)

All routes require JWT **and** `role === "admin"`.

| Method | Path                        | Auth        |
| ------ | --------------------------- | ----------- |
| GET    | `/api/admin/questions`      | JWT + admin |
| POST   | `/api/admin/questions`      | JWT + admin |
| PATCH  | `/api/admin/questions/:id`  | JWT + admin |
| DELETE | `/api/admin/questions/:id`  | JWT + admin |
| POST   | `/api/admin/questions/bulk` | JWT + admin |

**Request/response bodies:** define with Member C (must support CRUD, active toggle, bulk JSON array from textarea). Example create body (proposed):

```json
{
  "text": "…",
  "options": ["…", "…", "…", "…"],
  "correctIndex": 0,
  "active": true,
  "timeLimit": 30
}
```

---

## HTTP status codes (team guideline)

| Code | Use when                                   |
| ---- | ------------------------------------------ |
| 400  | Bad request / validation failed            |
| 401  | Missing or invalid JWT                     |
| 403  | Valid JWT but not allowed (e.g. not admin) |
| 404  | Resource not found                         |
| 409  | Conflict (e.g. duplicate email) — if used  |
| 500  | Unexpected server error                    |

---

## Related files

- Routes: `backend/routes/*.routes.js`
- Envelope helpers: `backend/utils/envelope.js`
- Frontend helper: `frontend/src/api/api.js`
