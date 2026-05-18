# Individual Contribution Reflection — Member B

**Unit:** COMP5347 Web Application Development  
**Assignment:** Assignment 2 — MERN Quiz Application  
**Role:** Member B — Quiz Engine (Backend APIs + Frontend Components) + Project Skeleton Architect

---

## 1. Subsystem Responsibility and Implementation

### Primary Subsystem: Quiz Engine

My primary responsibility was the **quiz engine** — the end-to-end system that lets a player start a quiz, answer timed questions one at a time, receive a scored result incorporating the timed-questions variation, and review their history on a leaderboard and personal attempts page.

This covered both backend and frontend work.

#### Backend: Quiz API (`backend/controllers/quiz.controller.js`)

I implemented four REST endpoints under `/api/quiz/`:

| Endpoint | Method | Description |
|---|---|---|
| `/api/quiz/session` | GET | Returns 6–10 randomly shuffled active questions (excludes `correctIndex`) |
| `/api/quiz/submit` | POST | Validates submission, computes `baseScore + timeBonus`, persists `Score` |
| `/api/quiz/attempts/me` | GET | Returns authenticated user's attempts with populated question detail |
| `/api/quiz/leaderboard` | GET | Returns top-20 scores sorted by `score DESC` then earliest `attemptedAt` |

Key technical decisions:

- **Fisher–Yates shuffle** (`backend/utils/shuffle.js`): Creates an unbiased random ordering of questions per session without exposing `correctIndex` to the client.
- **Zod server-side validation** (`backend/validation/quizSubmit.schema.js`): Validates `questionId` as a valid MongoDB ObjectId, `selectedAnswer` as integer 0–3, `secondsRemaining` as integer 0–120, a non-empty array, and no duplicate `questionId` values.
- **Timed-variation scoring**: `baseScore` (correctness) + `timeBonus` (speed) = `score`. The `timeBonus` is clamped server-side (see Section 2).
- **Score model extension** (`backend/models/Score.js`): Added `baseScore`, `timeBonus`, and per-answer `secondsRemaining` fields to support the variation requirement.
- **Demo seed script** (`backend/scripts/seedQuestions.js`): Idempotent seeder (`npm run seed:questions`) that inserts 10 `[SEED]` questions only when the active question count is below 6, enabling independent local testing without depending on Member C's admin CRUD.

#### Frontend: Quiz UI Components (`frontend/src/components/`)

- **`Quiz.jsx`** — The main quiz component. Manages state with **React Context + `useReducer`** pattern for predictable state transitions (`LOAD_START`, `LOAD_SUCCESS`, `SELECT_ANSWER`, `CONFIRM_ADVANCE`, `LOCK_ALL_FOR_SUBMIT`, `SUBMIT_SUCCESS`, etc.). Renders one question at a time; answers are locked on "Confirm answer" and cannot be changed. Implements a **per-question countdown timer** using a 250 ms `setInterval` tick and a `deadlineAt` timestamp, with urgent colour change at ≤5 s. On timer expiry without a selection, the first option (index 0) is auto-applied to keep the quiz moving.
- **`Attempts.jsx`** — Loads the player's own attempt history on mount and refreshes on the custom `quiz:submitted` browser event. Supports sorting by "Most recent" / "Highest score" and accordion-style expansion of per-answer detail (question text, selected option with ✓/✗, seconds remaining).
- **`Leaderboard.jsx`** — Fetches and renders the top-20 scores, also refreshing on `quiz:submitted`.
- **Routing**: Added `/play`, `/history`, and `/leaderboard` routes to `App.jsx`, all protected behind `ProtectedRoute`.

#### Project Skeleton Architect

Before any feature work began, I created the initial project skeleton that every team member built upon. This included the full `Tut4-G4/` directory structure, `backend/` Express server with health endpoint, Mongoose DB connection, API response envelope (`utils/envelope.js`), all stub controllers and route files, both `package.json` files with agreed dependencies (JWT, bcryptjs, Zod, React Hook Form), middleware stubs (`auth.middleware.js`, `admin.middleware.js`), Mongoose model stubs (`User`, `Question`, `Score`), the `SkeletonRead.md` architecture guide, and the `docs/API_CONTRACT.md` contract used for team alignment throughout the project.

---

## 2. Major Technical Challenge: Cheat-Proof Timed Scoring

### The Problem

The approved variation required **timed questions** where faster correct answers earn a fractional time bonus. The naive implementation would trust the `secondsRemaining` reported by the frontend directly. However, a player could manipulate the browser or intercept the network request to send inflated `secondsRemaining` values (e.g., 9999), effectively fabricating a perfect time bonus without playing quickly.

### The Solution: Server-Side Clamping

The key insight was that the server already stores each question's `timeLimit` in the database. Any `secondsRemaining` reported by the client that exceeds the server's recorded `timeLimit` for that question is physically impossible — you cannot have more seconds remaining than the timer started with.

**The formula** (implemented in `calcTimeBonus` in `quiz.controller.js`):

```js
function calcTimeBonus(answersWithMeta) {
  let totalAllotted = 0;
  let totalRemaining = 0;

  for (const { secondsRemaining, timeLimit } of answersWithMeta) {
    const limit = Math.max(1, timeLimit ?? 30);
    // Clamp: client cannot report more seconds than the question allowed
    const clamped = Math.min(secondsRemaining ?? 0, limit);
    totalAllotted += limit;
    totalRemaining += clamped;
  }

  if (totalAllotted === 0) return 0;
  const raw = totalRemaining / totalAllotted;
  return parseFloat(Math.min(1, raw).toFixed(2));
}
```

And in the submit loop, the clamping happens per-answer before scoring:

```js
const clampedSeconds = Math.min(secondsRemaining, question.timeLimit ?? 30);
```

The `timeLimit` is read from the `questionMap` (DB lookup result), not from the client's request. This means regardless of what value the client sends, the server enforces the correct upper bound.

A secondary challenge was the **timer expiry UX** in `Quiz.jsx`. When the countdown reaches zero, the component must auto-advance without any user interaction. The tricky part was avoiding race conditions where the expiry handler fires multiple times (once per 250 ms tick after expiry). I solved this with an `expiryHandledRef` ref that is set to `true` after the first expiry handling, and reset to `false` whenever a new question's timer starts:

```js
const expiryHandledRef = useRef(false);

// Reset on each new question
useEffect(() => {
  if (!currentQuestion) return;
  expiryHandledRef.current = false;
  // ...start timer...
}, [currentQuestion?.id, currentQuestion?.timeLimit]);

// Fire exactly once on expiry
useEffect(() => {
  if (secondsLeft > 0) return;
  if (expiryHandledRef.current) return;
  expiryHandledRef.current = true;
  // auto-advance with pick = currentDraft ?? 0
  void runConfirm(pick, 0);
}, [tick, ...]);
```

---

## 3. Mermaid Sequence Diagram — Quiz Engine Subsystem

```mermaid
sequenceDiagram
    actor Player
    participant Frontend as Quiz.jsx<br/>(React + useReducer)
    participant API as Backend API<br/>(Express)
    participant DB as MongoDB<br/>(Mongoose)

    Player->>Frontend: Click "Start Quiz"
    Frontend->>API: GET /api/quiz/session (Bearer token)
    API->>DB: Question.find({ active: true })
    DB-->>API: active questions list
    API->>API: Fisher–Yates shuffle; slice 6–10; strip correctIndex
    API-->>Frontend: { count, questions[ {id, text, options, timeLimit} ] }
    Frontend->>Frontend: dispatch LOAD_SUCCESS; stepIndex = 0

    loop For each question (stepIndex = 0 … n-1)
        Frontend->>Player: Render question + countdown timer (timeLimit seconds)
        alt Player selects & confirms before timer expires
            Player->>Frontend: Select option → dispatch SELECT_ANSWER
            Player->>Frontend: Click "Confirm answer"
            Frontend->>Frontend: Record secondsLeft at confirm time
        else Timer expires (secondsLeft reaches 0)
            Frontend->>Frontend: expiryHandledRef fires; pick = currentDraft ?? 0; secondsRemaining = 0
        end
        Frontend->>Frontend: dispatch CONFIRM_ADVANCE (or LOCK_ALL_FOR_SUBMIT on last question)
    end

    Frontend->>API: POST /api/quiz/submit<br/>{ answers: [{questionId, selectedAnswer, secondsRemaining}] }
    API->>API: Zod validation (ObjectId, selectedAnswer 0–3, no duplicates)
    API->>DB: Question.find({ _id: { $in: questionIds }, active: true })
    DB-->>API: question documents (with timeLimit, correctIndex)
    API->>API: For each answer: isCorrect check; clamp secondsRemaining to DB timeLimit
    API->>API: calcTimeBonus: totalRemaining / totalAllotted → min(1, raw) rounded to 2dp
    API->>API: score = baseScore + timeBonus
    API->>DB: Score.create({ userId, baseScore, timeBonus, score, answers })
    DB-->>API: saved Score document
    API-->>Frontend: { attemptId, baseScore, timeBonus, score, total, answers, attemptedAt }
    Frontend->>Frontend: dispatch SUBMIT_SUCCESS; render result screen
    Frontend->>Frontend: window.dispatchEvent(new CustomEvent("quiz:submitted"))

    par Refresh Attempts
        Frontend->>API: GET /api/quiz/attempts/me
        API->>DB: Score.find({ userId }).sort(-createdAt).populate(answers.questionId)
        DB-->>API: attempts with question text/options
        API-->>Frontend: { attempts: [...] }
    and Refresh Leaderboard
        Frontend->>API: GET /api/quiz/leaderboard
        API->>DB: Score.aggregate → lookup User → sort score DESC → limit 20
        DB-->>API: leaderboard entries
        API-->>Frontend: { leaderboard: [...] }
    end
    Frontend->>Player: Display attempts and leaderboard updated
```

---

## 4. Git Commit History Analysis

The table below lists my meaningful commits with hashes and explanations.

> **Note on commit grouping:** Because this was a collaborative university assignment with iterative local testing before pushes, some large feature sets were grouped into single commits (e.g. `83d6ddf` and `8b55b30`). The content of each commit is described fully below.

| # | Commit Hash | Date | Message / Description |
|---|---|---|---|
| 1 | `22d4bcaa` | May 5 | **Create README.md** — Initial repository README establishing the project purpose, tech stack, and team structure. |
| 2 | `831bdf4c` | May 5 | **Restore all project files on clean school history** — Bootstrapped the full project skeleton: `backend/` Express server, `db.js`, `envelope.js`, all stub controllers (`auth`, `quiz`, `admin`), all stub routes, middleware (`auth.middleware.js`, `admin.middleware.js`), Mongoose model stubs (`User`, `Question`, `Score`), `frontend/` Vite + React scaffolding with `App.jsx`, `main.jsx`, `api.js` fetch helper, `SkeletonRead.md` architecture guide, and `docs/API_CONTRACT.md`. This commit was the foundation every team member built on. |
| 3 | `8b55b30` | May 9 | **Member B handoff** — First major quiz engine implementation: `GET /api/quiz/session` (active-only questions, Fisher–Yates shuffle, `timeLimit` field), `POST /api/quiz/submit` (correctness check, `Score.create`), `GET /api/quiz/leaderboard`, `GET /api/quiz/attempts/me`. Frontend: initial `Quiz.jsx` with Context + useReducer, `Leaderboard.jsx`, `Attempts.jsx`, routes `/play`, `/history`, `/leaderboard`. Updated `API_CONTRACT.md` with timed variation fields and scoring formula. |
| 4 | `98fbdedd` | May 11 | **-** — Added `backend/utils/shuffle.js` (Fisher–Yates implementation extracted to utility), `backend/validation/quizSubmit.schema.js` (Zod schema for submit body with ObjectId validation, duplicate detection, `secondsRemaining` bounds), `backend/scripts/seedQuestions.js` (idempotent 10-question seeder), updated quiz controller to use new utilities. |
| 5 | `9f326e6` | May 11 | **Merge auth routing; resolve Home.jsx conflict** — Integrated Member A's `ProtectedRoute`/`AdminRoute`/`GuestOnlyRoute` components with my quiz routes; resolved a merge conflict in `Home.jsx` to keep the auth-aware landing page with links to `/play`, `/history`, `/leaderboard`; wired `/history` route to `Attempts` component. |
| 6 | `02c1d22d` | May 11 | **Rename app folder jay to Tut4-G4; update docs** — Renamed the working directory from `jay/` to `Tut4-G4/` per team agreement for final submission structure; updated all doc references. |
| 7 | `83d6ddf3` | May 13 | **memberB** — Full timed-variation implementation: (a) Refactored `Quiz.jsx` to sequential one-question-at-a-time flow with per-answer locking; (b) Implemented 250 ms countdown timer with `deadlineAt` timestamp approach and `expiryHandledRef` to prevent double-fire; (c) Updated `submitQuizAttempt` controller with `calcTimeBonus` (server-side clamping formula) and extended `Score` model with `baseScore`/`timeBonus`/per-answer `secondsRemaining`; (d) Updated `getMyAttempts` to populate question text/options with `"(question deleted)"` fallback; (e) Updated `Attempts.jsx` to accordion layout with per-question answer detail; (f) Updated `Leaderboard.jsx` to show `baseScore + timeBonus bonus = finalScore`; (g) Updated `API_CONTRACT.md` with all new response shapes. |
| 8 | `91532d2a` | May 9 | **Merge PR #2** — Merged initial skeleton branch into `main`, making the skeleton available to all team members to branch from. |
| 9 | `9fad9912` | May 11 | **Merge PR #5** — Merged seed + Zod validation additions into main. |
| 10 | `7911e58f` | May 11 | **Merge PR #6** — Merged auth routing conflict resolution into main. |
| 11 | `9c321788` | May 11 | **Merge PR #7** — Merged folder rename into main to standardise project structure. |
| 12 | `ea64aaa4` | May 13 | **Merge PR #8** — Merged full timed-variation quiz implementation into main, making the complete quiz engine available for integration. |
| 13 | `e876f059` | May 18 | **Merge PR #12** — Final integration merge into main for submission. |

**Total meaningful commits from Member B: 13**

---

## 5. Reflection on Design Decisions for the Approved Variation

### Variation: Timed Questions

The group's approved variation was **Timed Questions** — each question has a per-question time limit and the player receives a speed bonus for answering quickly.

#### Decision 1: `timeBonus` as a normalised fraction (0.00–1.00), not per-question points

An alternative design would give a fixed bonus per question answered within time. I chose a normalised fraction for the whole quiz instead because:
- It scales fairly regardless of quiz length (6 vs 10 questions).
- The maximum possible bonus (+1.0) is small relative to the base score, so speed is a tiebreaker rather than dominating correctness.
- The formula `min(1, totalSecondsRemaining / totalSecondsAllotted)` aggregates all questions naturally, rewarding consistently fast players over those who rushed one question.

#### Decision 2: Server-side clamping of `secondsRemaining`

Rather than deriving time bonus purely from server-side session tracking (which would require the server to know when each question started and enforce a real-time session clock), I chose to accept client-reported `secondsRemaining` but clamp it against the DB `timeLimit`. This is a pragmatic trade-off:
- A full server-side session clock would require storing a session start time per question and computing elapsed time at submit — significantly more complexity and state.
- For an assignment scope, client-reported + server-clamped is sufficient to prevent simple cheating (inflated values) while avoiding session state overhead.
- The clamping rule is clearly documented in both the controller and the API contract.

#### Decision 3: Sequential one-question-at-a-time flow with irrevocable confirmation

I chose a sequential, locked flow (confirm once, cannot change) rather than a page-per-question with back navigation, because:
- It mirrors real-world timed quiz UX where going back would trivially defeat the timer.
- State management is simpler: `confirmedAnswers` is an append-only map; `stepIndex` only advances.
- The `useReducer` pattern makes each state transition explicit and testable.

#### Decision 4: Leaderboard ranks all attempts, not best-per-user

The leaderboard shows every attempt, not just a user's best score. This was a conscious team decision because:
- It rewards consistent improvement — a player who gets 8.45 twice appears higher than someone with one lucky 8.45.
- It creates more visible activity on the leaderboard, which suits a demo/class context.
- The design is documented in `MEMBER_B_HANDOFF.md` and `API_CONTRACT.md` so the whole team understood the rule.

#### Decision 5: Timer expiry → auto-apply index 0

When the timer expires with no selection, index 0 is applied rather than submitting a blank answer. This was chosen to:
- Avoid a special "no answer" case in the scoring and display logic.
- Keep the quiz moving without blocking state; a blank would require a separate code path.
- The rule is displayed to the player as a UI hint ("If you have not selected one, the first option is applied so the quiz can continue"), so it is not a hidden penalty.
