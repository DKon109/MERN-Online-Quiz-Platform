# Member B Handoff (Before Push)

> **Doc index:** [`TEAM_DOCS_INDEX.md`](./TEAM_DOCS_INDEX.md) — who maintains which file.  
> **Ongoing notes:** add dated bullets to the bottom of **this** file (`MEMBER_B_HANDOFF.md`); we are not using a separate B work-log file.

## 1) What I completed

### Backend

- Implemented `GET /api/quiz/session` in `backend/controllers/quiz.controller.js`
  - Returns active questions only
  - Shuffles questions per session with **Fisher–Yates** (`backend/utils/shuffle.js`)
  - Returns 6–10 questions (depending on available active questions)
  - Excludes `correctIndex` from response payload; includes **`timeLimit`** (seconds, default 30) for timed variation / frontend countdown

- Implemented `POST /api/quiz/submit`
  - **Zod** server-side validation for `answers` (`backend/validation/quizSubmit.schema.js`): valid Mongo `questionId` strings, `selectedAnswer` as integer 0–3 (coerced from string), non-empty array, no duplicate `questionId`
  - Rejects invalid/inactive question IDs after DB lookup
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

- **Demo seed (before Member C merges admin into the shared `Tut4-G4` tree)**
  - Script: `backend/scripts/seedQuestions.js`
  - NPM script: `npm run seed:questions` (run from `Tut4-G4/backend/` with `MONGO_URI` set)
  - Inserts **10** active questions whose `text` starts with `[SEED]` if there are **fewer than 6** active questions; otherwise skips (idempotent for typical dev DB)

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

- **Routing (shared skeleton after Member A merge)**  
  - Player home is a **landing page** with links (`frontend/src/pages/Home.jsx`).  
  - **My attempts** UI is mounted at **`/history`** via `frontend/src/App.jsx` (`Attempts` inside `ProtectedRoute`), not inlined on `Home`.

### Documentation

- Updated `docs/API_CONTRACT.md` quiz section to match current Member B responses (including Zod validation note on submit).

## 2) Dev workflow: seed questions (Member C merge not required)

From `Tut4-G4/backend/`:

```bash
cp .env.example .env   # if needed
# Set MONGO_URI in .env, then:
npm run seed:questions
```

Then start API and frontend; log in and use `/play` to run a full quiz when active question count was below 6 before seeding.

To remove seed data later (optional):

```js
// In mongosh or Compass: deleteMany({ text: /^\\[SEED\\]/ })
```

## 3) Dependency matrix (what unblocks what)

| Dependency | When ready | Member B follow-up |
|------------|------------|---------------------|
| **Member A** — JWT + `/auth/me` stable on `Tut4-G4` | Done or after each auth PR | Re-test `/play`, `/history`, `/leaderboard` with real tokens; align `req.user.id` / `role` if A standardises payload |
| **Member C** — Admin CRUD merged into `Tut4-G4` | After C’s PR | Re-run E2E without seed; confirm `Question` shape still matches quiz engine; adjust if variation fields added |
| **Member D** — global error/envelope conventions | After D’s pass | Align `400` error strings with team style if needed |

**Member B can proceed without C** for local/demo testing by using `npm run seed:questions`.

## 4) Current API shape (implemented)

### `GET /api/quiz/session`

```json
{
  "success": true,
  "data": {
    "count": 6,
    "questions": [
      { "id": "...", "text": "...", "options": ["A", "B", "C", "D"], "timeLimit": 30 }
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

## 5) Requests to Member A (Auth)

- Confirm JWT payload field names for authenticated user:
  - preferred: `req.user.id` and `req.user.role`
- Current Member B code temporarily accepts `id` or `_id` for compatibility.
- Ensure login/register flow stores valid JWT in frontend `localStorage` key: `token`.
- Confirm player role default remains `"player"` in user creation.

## 6) Requests to Member C (Admin)

- Keep `Question` schema aligned with current quiz engine expectations:
  - `text` (string)
  - `options` (array length 4)
  - `correctIndex` (0-3)
  - `active` (boolean)
- If variation fields are added (e.g. category, imageUrl), keep existing fields backward compatible.
- Ensure admin CRUD does not break active-question query used by `/api/quiz/session`.
- After merge: team can delete or ignore `[SEED]` questions if they clutter the admin list.

## 7) Requests to Member D (Integration/Robustness/Docs)

- Keep envelope consistency: `{ success, data? }` and `{ success, error }`.
- Document and confirm leaderboard policy: **all attempts** vs best-per-user (currently all attempts).
- Add integration test checklist for:
  - auth required on all quiz endpoints
  - invalid answers rejected with `400` (including Zod validation failures on submit)
  - submit rate limit behavior
  - inactive questions not included in quiz session
- Sync top-level README/API docs with final agreed payload shapes.

## 8) Known decisions and open items

- Decision currently used: leaderboard is based on **all attempts**.
- Open item: if team wants best-per-user leaderboard, backend aggregation and API docs need update.
- Open item: approved variation-specific fields and scoring adjustments are not yet integrated in Member B logic.

## 9) Quick verification steps

1. Set `MONGO_URI`, run `cd Tut4-G4/backend && npm run seed:questions` if you need sample questions.
2. Login as a player (JWT in `localStorage.token`).
3. Open `/play`, start quiz (`/api/quiz/session`) and answer all questions.
4. Submit (`/api/quiz/submit`) and check score rendered.
5. Open `/history` — confirm attempts list updates (or auto-refresh after submit if UI is on same session).
6. Open `/leaderboard` or use home link — confirm leaderboard updates after submit.

## 10) Change log (Member B)

Append new bullets here when you merge significant B work (replaces a separate work-log file).

- Quiz API implemented (`session`, `submit`, `attempts/me`, `leaderboard`) with `Question` / `Score` integration; Fisher–Yates shuffle; Zod validation on submit; session includes `timeLimit`.
- Frontend: `Quiz` (Context + useReducer), `Attempts`, `Leaderboard`; `quiz:submitted` refresh; routes `/play`, `/history`, `/leaderboard`.
- Dev seed: `npm run seed:questions` when there are fewer than 6 active questions.
- Docs: `API_CONTRACT.md` quiz section kept in sync with this file.
