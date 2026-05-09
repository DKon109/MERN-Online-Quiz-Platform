# Member B Handoff (Before Push)

This document summarizes the work completed by Member B and the integration points for Members A, C, and D.

## 1) What Member B completed

### Backend

- Implemented `GET /api/quiz/session` in `backend/controllers/quiz.controller.js`
  - Returns active questions only
  - Shuffles questions per session
  - Returns 6-10 questions (depending on available active questions)
  - Excludes `correctIndex` from response payload

- Implemented `POST /api/quiz/submit`
  - Validates answer payload
  - Rejects duplicates/invalid question IDs/inactive questions
  - Calculates score (`+1` per correct answer)
  - Persists attempt in `Score` model
  - Returns `attemptId`, `score`, `total`, `answers`, `attemptedAt`

- Implemented `GET /api/quiz/attempts/me`
  - Returns authenticated user's attempts
  - Sorted by most recent first

- Implemented `GET /api/quiz/leaderboard`
  - Current policy: **all attempts** (not best-per-user)
  - Sorted by `score DESC`, then earliest `attemptedAt`
  - Returns top 20 entries

### Frontend

- Updated `frontend/src/components/Quiz.jsx`
  - Implemented quiz state with **Context + useReducer**
  - Added start session flow, answer selection, submit flow, and score rendering
  - Emits `quiz:submitted` browser event after successful submission

- Added `frontend/src/components/Attempts.jsx`
  - Calls `/api/quiz/attempts/me`
  - Displays attempts list with date/time
  - Supports sorting: `Most recent` / `Highest score`
  - Auto-refreshes when `quiz:submitted` event is emitted

- Updated `frontend/src/components/Leaderboard.jsx`
  - Calls `/api/quiz/leaderboard`
  - Displays leaderboard entries with score and timestamp
  - Supports sorting: `Highest score` / `Most recent`
  - Auto-refreshes when `quiz:submitted` event is emitted

- Updated `frontend/src/pages/Home.jsx`
  - Added `Attempts` component into player flow

### Documentation

- Updated `docs/API_CONTRACT.md` quiz section to match current Member B responses.

## 2) Current API shape (implemented)

### `GET /api/quiz/session`

```json
{
  "success": true,
  "data": {
    "count": 6,
    "questions": [
      { "id": "...", "text": "...", "options": ["A", "B", "C", "D"] }
    ]
  }
}
```

### `POST /api/quiz/submit`

```json
{
  "success": true,
  "data": {
    "attemptId": "...",
    "score": 7,
    "total": 8,
    "answers": [
      { "questionId": "...", "selectedAnswer": 2, "isCorrect": true }
    ],
    "attemptedAt": "2026-05-09T06:00:00.000Z"
  }
}
```

### `GET /api/quiz/attempts/me`

```json
{
  "success": true,
  "data": {
    "attempts": [
      {
        "attemptId": "...",
        "score": 7,
        "total": 8,
        "attemptedAt": "2026-05-09T06:00:00.000Z"
      }
    ]
  }
}
```

### `GET /api/quiz/leaderboard`

```json
{
  "success": true,
  "data": {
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
}
```

## 3) Requests to Member A (Auth)

- Confirm JWT payload field names for authenticated user:
  - preferred: `req.user.id` and `req.user.role`
- Current Member B code temporarily accepts `id` or `_id` for compatibility.
- Ensure login/register flow stores valid JWT in frontend `localStorage` key: `token`.
- Confirm player role default remains `"player"` in user creation.

## 4) Requests to Member C (Admin)

- Keep `Question` schema aligned with current quiz engine expectations:
  - `text` (string)
  - `options` (array length 4)
  - `correctIndex` (0-3)
  - `active` (boolean)
- If variation fields are added (e.g. category, imageUrl), keep existing fields backward compatible.
- Ensure admin CRUD does not break active-question query used by `/api/quiz/session`.

## 5) Requests to Member D (Integration/Robustness/Docs)

- Keep envelope consistency: `{ success, data? }` and `{ success, error }`.
- Document and confirm leaderboard policy: **all attempts** vs best-per-user (currently all attempts).
- Add integration test checklist for:
  - auth required on all quiz endpoints
  - invalid answers rejected with `400`
  - submit rate limit behavior
  - inactive questions not included in quiz session
- Sync top-level README/API docs with final agreed payload shapes.

## 6) Known decisions and open items

- Decision currently used: leaderboard is based on **all attempts**.
- Open item: if team wants best-per-user leaderboard, backend aggregation and API docs need update.
- Open item: approved variation-specific fields and scoring adjustments are not yet integrated in Member B logic.

## 7) Quick verification steps

1. Login as a player (JWT in `localStorage.token`).
2. Start quiz (`/api/quiz/session`) and answer all questions.
3. Submit (`/api/quiz/submit`) and check score rendered.
4. Confirm `My Attempts` updates automatically.
5. Confirm `Leaderboard` updates automatically.
