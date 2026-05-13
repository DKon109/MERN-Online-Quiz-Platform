# API contract (draft)

Team agreement for HTTP APIs in this repo. Update this file when routes or payloads change.

**Status:** Quiz section reflects **current implementation** (Member B). Auth and Admin sections remain proposed until Members A/C merge.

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

Returns shuffled active questions for a new quiz attempt (count 6–10 per assignment spec). `correctIndex` is **not** included in the response.

**Success `data`:**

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

**Variation (Timed questions):** `timeLimit` is the per-question countdown in seconds (5–120, default 30). The frontend runs a countdown per question; the server uses the DB-stored `timeLimit` values (not client-supplied) when computing the timer bonus on submit.

### `POST /api/quiz/submit`

**Request body:**

```json
{
  "answers": [
    {
      "questionId": "507f1f77bcf86cd799439011",
      "selectedAnswer": 0,
      "secondsRemaining": 18
    }
  ]
}
```

- `selectedAnswer`: integer 0–3 (coerced from string).
- `secondsRemaining`: integer 0–120, seconds left on that question's timer when the player confirmed (optional, defaults to `0`). The server clamps this to the DB question's `timeLimit`; the client cannot inflate the bonus.

Validated with **Zod** (`backend/validation/quizSubmit.schema.js`). Invalid payloads return `400` with `error` joining all issues with `"; "`. Duplicate `questionId` values are also rejected at `400`.

**Timer bonus formula (Timed variation):**

```
rawBonus          = sum(secondsRemaining) / sum(timeLimit)   // 0.0 – 1.0
timeBonus         = min(1.00, rawBonus)  rounded to 2 dp
score (final)     = baseScore + timeBonus
```

**Success `data`:**

```json
{
  "attemptId": "...",
  "baseScore": 7,
  "timeBonus": 0.45,
  "score": 7.45,
  "total": 8,
  "answers": [
    {
      "questionId": "...",
      "selectedAnswer": 2,
      "isCorrect": true,
      "secondsRemaining": 18
    }
  ],
  "attemptedAt": "2026-05-09T06:00:00.000Z"
}
```

### `GET /api/quiz/attempts/me`

Returns the authenticated player's attempts sorted by most recent first. Each attempt includes full answer detail (question text and options are populated from the DB; if a question was deleted after the attempt, `questionText` falls back to `"(question deleted)"`).

**Success `data`:**

```json
{
  "attempts": [
    {
      "attemptId": "...",
      "baseScore": 7,
      "timeBonus": 0.45,
      "score": 7.45,
      "total": 8,
      "attemptedAt": "2026-05-05T12:00:00.000Z",
      "answers": [
        {
          "questionId": "...",
          "questionText": "What does HTTP 404 mean?",
          "options": ["OK", "Not Found", "Server Error", "Redirect"],
          "selectedAnswer": 1,
          "selectedOptionText": "Not Found",
          "isCorrect": true,
          "secondsRemaining": 18
        }
      ]
    }
  ]
}
```

### `GET /api/quiz/leaderboard`

**Policy:** all attempts (not best-per-user), sorted by `score DESC` then earliest `attemptedAt`, top 20. `score` is the final value including timer bonus, so faster correct answers rank higher on equal correctness.

**Success `data`:**

```json
{
  "leaderboard": [
    {
      "attemptId": "...",
      "userId": "...",
      "username": "alice",
      "baseScore": 10,
      "timeBonus": 0.80,
      "score": 10.80,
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
