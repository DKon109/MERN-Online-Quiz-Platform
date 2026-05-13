# Member B Handoff (Before Push)

> **Doc index:** [`TEAM_DOCS_INDEX.md`](./TEAM_DOCS_INDEX.md) — who maintains which file.  
> **Ongoing notes:** add dated bullets to the bottom of **this** file (`MEMBER_B_HANDOFF.md`); we are not using a separate B work-log file.

## 1) What I completed

### Backend

- `GET /api/quiz/session` (`backend/controllers/quiz.controller.js`)
  - Returns active questions only; excludes `correctIndex`
  - Shuffles per session with **Fisher–Yates** (`backend/utils/shuffle.js`)
  - Returns 6–10 questions; each question includes **`timeLimit`** (seconds, 5–120, default 30)

- `POST /api/quiz/submit`
  - **Zod** server-side validation (`backend/validation/quizSubmit.schema.js`): valid Mongo `questionId`, `selectedAnswer` 0–3, non-empty array, no duplicates, optional `secondsRemaining` 0–120
  - Rejects invalid/inactive question IDs after DB lookup
  - **Timed variation scoring:**
    - `baseScore` = correct answers count (+1 each)
    - `timeBonus` = min(1.00, totalSecondsRemaining / totalSecondsAllotted), rounded to 2 dp  
      — server clamps each `secondsRemaining` to the DB question's `timeLimit` (cheat-proof)
    - `score` (final, used for leaderboard) = `baseScore + timeBonus`
  - Persists `Score` with `baseScore`, `timeBonus`, `score`, and per-answer `secondsRemaining`
  - Returns `attemptId`, `baseScore`, `timeBonus`, `score`, `total`, `answers`, `attemptedAt`

- `GET /api/quiz/attempts/me`
  - Returns authenticated user's attempts sorted by most recent first
  - Populates `answers.questionId` → includes `questionText`, `options`, `selectedOptionText`, `isCorrect`, `secondsRemaining` per answer
  - Fallback text `"(question deleted)"` if question was removed after the attempt

- `GET /api/quiz/leaderboard`
  - All attempts, sorted by `score DESC` (includes timeBonus) then earliest `attemptedAt`
  - Returns top 20; each entry includes `baseScore`, `timeBonus`, `score`

- **Demo seed** (`backend/scripts/seedQuestions.js`)
  - `npm run seed:questions` (from `Tut4-G4/backend/` with `MONGO_URI` set)
  - Inserts 10 `[SEED]` questions if fewer than 6 active questions exist (idempotent)
  - Seed questions default to `timeLimit: 30`

### Frontend

- `frontend/src/components/Quiz.jsx`
  - **Sequential flow** — one question at a time; answer is locked on "Confirm answer" and cannot be changed
  - State: **Context + useReducer** with `stepIndex`, `confirmedAnswers`, `timedAnswers`, `currentDraft`
  - **Per-question countdown** using `timeLimit` from session; 250 ms tick; urgent colour at ≤ 5 s
  - **Timer expiry rule:** if player confirmed before expiry → locks that answer; if not → first option (index 0) is auto-applied, quiz continues
  - Tracks `secondsLeft` at confirm time per question (`timedAnswers`); sends as `secondsRemaining` in submit payload
  - Result screen shows `Correct answers`, `Time bonus`, and `Final score` separately
  - Emits `quiz:submitted` browser event after successful submission

- `frontend/src/components/Attempts.jsx`
  - Auto-loads on mount; refreshes on `quiz:submitted`
  - Sortable: `Most recent` / `Highest score`
  - Accordion rows — click to expand answer detail per question:
    - Question text, selected option (green ✓ / red ✗), seconds remaining when confirmed
  - Score label shows `baseScore + timeBonus bonus = finalScore`

- `frontend/src/components/Leaderboard.jsx`
  - Calls `/api/quiz/leaderboard`; auto-refreshes on `quiz:submitted`
  - Sortable: `Highest score` / `Most recent`

- **Routing** — `/play` (Quiz), `/history` (Attempts), `/leaderboard` (Leaderboard), all behind `ProtectedRoute`

### Documentation

- `docs/API_CONTRACT.md` quiz section fully updated: timed variation fields, bonus formula, new response shapes for `submit`, `attempts/me`, and `leaderboard`.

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

See `docs/API_CONTRACT.md` for the authoritative full shapes. Abbreviated summaries:

### `GET /api/quiz/session`

```json
{
  "success": true,
  "data": {
    "count": 6,
    "questions": [
      { "id": "...", "text": "...", "options": ["A","B","C","D"], "timeLimit": 30 }
    ]
  }
}
```

### `POST /api/quiz/submit`

Request body now includes `secondsRemaining` per answer (optional, defaults to 0):

```json
{
  "answers": [{ "questionId": "...", "selectedAnswer": 2, "secondsRemaining": 18 }]
}
```

Response:

```json
{
  "success": true,
  "data": {
    "attemptId": "...",
    "baseScore": 7,
    "timeBonus": 0.45,
    "score": 7.45,
    "total": 8,
    "answers": [{ "questionId": "...", "selectedAnswer": 2, "isCorrect": true, "secondsRemaining": 18 }],
    "attemptedAt": "2026-05-09T06:00:00.000Z"
  }
}
```

### `GET /api/quiz/attempts/me`

```json
{
  "success": true,
  "data": {
    "attempts": [{
      "attemptId": "...",
      "baseScore": 7, "timeBonus": 0.45, "score": 7.45, "total": 8,
      "attemptedAt": "...",
      "answers": [{
        "questionId": "...",
        "questionText": "...", "options": ["A","B","C","D"],
        "selectedAnswer": 1, "selectedOptionText": "B",
        "isCorrect": true, "secondsRemaining": 18
      }]
    }]
  }
}
```

### `GET /api/quiz/leaderboard`

```json
{
  "success": true,
  "data": {
    "leaderboard": [{
      "attemptId": "...", "userId": "...", "username": "alice",
      "baseScore": 10, "timeBonus": 0.80, "score": 10.80,
      "total": 10, "attemptedAt": "..."
    }]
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

- Decision: leaderboard is based on **all attempts** (not best-per-user). `score` includes `timeBonus` so faster correct players rank higher on equal correctness.
- Decision: timer expiry with no selection → index 0 auto-applied (documented in UI hint text). Team may change this rule; only `Quiz.jsx` needs updating.
- Decision: `timeBonus` is purely client-reported `secondsRemaining` (server-clamped to each question's `timeLimit`). No server-side session clock — acceptable for assignment scope.
- Closed: variation-specific fields and scoring are now fully integrated (`timeLimit`, `secondsRemaining`, `baseScore`, `timeBonus` in `Score` model, submit endpoint, attempts/me, leaderboard, and frontend).

## 9) Quick verification steps

1. Set `MONGO_URI`, run `cd Tut4-G4/backend && npm run seed:questions` if active question count < 6.
2. Login as a player (JWT stored in `localStorage.token`).
3. Open `/play` — confirm questions are shown **one at a time** with a countdown timer.
4. Let a timer expire on one question; confirm the first option is auto-selected and quiz advances.
5. Confirm remaining questions manually; on last question click "Confirm final answer & submit".
6. Verify result screen shows **Correct answers / Time bonus / Final score** separately.
7. Open `/history` — confirm attempts auto-refresh, click a row to expand answer detail (question text, selected option ✓/✗, seconds remaining).
8. Open `/leaderboard` — confirm `score` reflects final value including timeBonus.

## 10) Change log (Member B)

- Initial quiz API: `session`, `submit`, `attempts/me`, `leaderboard`; Fisher–Yates shuffle; Zod validation; `timeLimit` in session payload.
- Frontend: `Quiz` (Context + useReducer), `Attempts`, `Leaderboard`; `quiz:submitted` refresh; routes `/play`, `/history`, `/leaderboard`.
- Dev seed: `npm run seed:questions`.
- **Sequential quiz + per-answer lock:** `Quiz.jsx` refactored to show one question at a time; answer confirmed with dedicated button; cannot change after confirmation.
- **Per-question countdown:** `timeLimit`-based timer per question; 250 ms tick; urgent colour ≤ 5 s; timer expiry auto-advances (no selection → index 0).
- **Timed variation scoring:** `baseScore` + `timeBonus` (max +1, server-side formula) = `score`; `Score` model extended with `baseScore`, `timeBonus`, per-answer `secondsRemaining`; submit schema accepts `secondsRemaining`; controller clamps to DB `timeLimit`.
- **Attempts detail:** `getMyAttempts` populates question text/options; `Attempts.jsx` accordion with per-question answer breakdown.
- **Docs:** `API_CONTRACT.md` and this file updated to reflect all implemented shapes and variation decisions.
