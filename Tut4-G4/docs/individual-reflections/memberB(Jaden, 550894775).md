# Individual Contribution Reflection — MemberB (Jaden, 550894775)

**Unit:** COMP5347 Web Application Development · **Assignment 2 — MERN Quiz Application**  
**Role:** Member B — Quiz Engine + Project Skeleton Architect

---

## 1. Subsystem: Quiz Engine & Project Skeleton

### Project Skeleton (built first, used by all members)

Before any feature work, I created the full `Tut4-G4/` project skeleton that all members built upon: Express server (`server.js`), MongoDB connection (`config/db.js`), unified API response envelope (`utils/envelope.js` — `sendSuccess`/`sendError`), stub controllers and route files for all three subsystems, JWT auth middleware (`auth.middleware.js`), role-guard middleware (`admin.middleware.js`), Mongoose model stubs (`User`, `Question`, `Score`), Vite + React frontend scaffold, `api.js` fetch helper with Bearer token injection, `SkeletonRead.md` architecture guide, and the shared `docs/API_CONTRACT.md` used for team alignment.

### Quiz Engine (Backend)

| Endpoint | Key Logic |
|---|---|
| `GET /api/quiz/session` | Fisher–Yates shuffle (`utils/shuffle.js`); strips `correctIndex`; returns 6–10 questions with `timeLimit` |
| `POST /api/quiz/submit` | Zod validation (`quizSubmit.schema.js`); server-side `timeBonus` clamping; persists `Score` |
| `GET /api/quiz/attempts/me` | Populates question text/options; `"(question deleted)"` fallback |
| `GET /api/quiz/leaderboard` | MongoDB aggregation; joins `User`; sorts by `score DESC`; top 20 |

Also wrote `scripts/seedQuestions.js` — an idempotent seeder (`npm run seed:questions`) so Member B could test independently before Member C's admin CRUD was merged.

### Quiz Engine (Frontend)

- **`Quiz.jsx`** — Context + `useReducer` state machine; sequential one-question flow with irrevocable answer locking; 250 ms countdown timer using `deadlineAt` timestamp; auto-advance on expiry (index 0 if no selection); emits `quiz:submitted` browser event after successful submit.
- **`Attempts.jsx`** — Accordion history with per-question answer detail; sortable; refreshes on `quiz:submitted`.
- **`Leaderboard.jsx`** — Top-20 display; refreshes on `quiz:submitted`.
- Routes `/play`, `/history`, `/leaderboard` added to `App.jsx` behind `ProtectedRoute`.

---

## 2. Major Technical Challenge: Cheat-Proof Timed Scoring

**Problem:** The timed-variation bonus required trusting `secondsRemaining` values sent by the client. A player could manipulate the request to send inflated values (e.g. `secondsRemaining: 9999`) and gain an unfair bonus.

**Solution — server-side clamping:** Because each question's `timeLimit` is already stored in MongoDB, any client value exceeding that limit is physically impossible. The server clamps before scoring:

```js
// quiz.controller.js — calcTimeBonus
for (const { secondsRemaining, timeLimit } of answersWithMeta) {
  const limit = Math.max(1, timeLimit ?? 30);
  const clamped = Math.min(secondsRemaining ?? 0, limit); // ← cheat-proof clamp
  totalAllotted += limit;
  totalRemaining += clamped;
}
const timeBonus = parseFloat(Math.min(1, totalRemaining / totalAllotted).toFixed(2));
```

A secondary challenge was the timer **race condition** in `Quiz.jsx`. The 250 ms interval fires multiple times after expiry. I used an `expiryHandledRef` that is set on the first fire and reset on each new question, ensuring the auto-advance handler runs exactly once:

```js
if (expiryHandledRef.current) return; // skip subsequent ticks
expiryHandledRef.current = true;
await runConfirm(stateRef.current.currentDraft ?? 0, 0);
```

---

## 3. Architecture Diagram — Member B's Subsystem

```mermaid
graph TD
    subgraph Skeleton["Project Skeleton — built by Member B"]
        S1["server.js · db.js · envelope.js"]
        S2["auth.middleware · admin.middleware"]
        S3["Model stubs: User · Question · Score"]
        S4["API_CONTRACT.md · SkeletonRead.md"]
    end

    subgraph Backend["Backend Quiz Engine — Member B"]
        B1["GET /api/quiz/session\nFisher-Yates shuffle · strip correctIndex"]
        B2["POST /api/quiz/submit\nZod validation · timeBonus clamping"]
        B3["GET /api/quiz/attempts/me\npopulate question text"]
        B4["GET /api/quiz/leaderboard\naggregate · join User · top-20"]
        B5["seedQuestions.js\nidempotent demo seed"]
    end

    subgraph Frontend["Frontend Quiz UI — Member B"]
        F1["Quiz.jsx\nContext + useReducer · countdown timer"]
        F2["Attempts.jsx\naccordion history · sortable"]
        F3["Leaderboard.jsx\nauto-refresh on quiz:submitted"]
    end

    DB[("MongoDB")]

    Skeleton -->|foundation used by all members| Backend
    Skeleton -->|foundation used by all members| Frontend
    B1 & B2 & B3 & B4 --> DB
    F1 -->|"GET /api/quiz/session"| B1
    F1 -->|"POST /api/quiz/submit"| B2
    F2 -->|"GET /api/quiz/attempts/me"| B3
    F3 -->|"GET /api/quiz/leaderboard"| B4
    F1 -.->|"quiz:submitted event"| F2
    F1 -.->|"quiz:submitted event"| F3
```

---

## 4. Git Commit History

| Hash | Date | Description |
|---|---|---|
| `22d4bcaa` | May 5 | Create root README.md |
| `831bdf4c` | May 5 | **Skeleton:** full project structure — Express server, db, envelope, all stubs, model stubs, Vite+React scaffold, SkeletonRead.md, API_CONTRACT.md |
| `8b55b300` | May 9 | **Quiz engine v1:** all 4 quiz APIs implemented; `Quiz.jsx` with Context+useReducer; `Leaderboard.jsx`; `Attempts.jsx`; routes `/play`, `/history`, `/leaderboard`; API_CONTRACT updated |
| `98fbdedd` | May 11 | Extract `shuffle.js`; add Zod submit schema (`quizSubmit.schema.js`); add `seedQuestions.js` seeder |
| `9f326e69` | May 11 | Merge auth routing from Member A; resolve `Home.jsx` conflict; wire `/history` → Attempts |
| `02c1d22d` | May 11 | Rename working directory `jay/` → `Tut4-G4/`; update all doc references |
| `83d6ddf3` | May 13 | **Timed variation full impl:** sequential quiz + per-answer lock; 250 ms countdown + expiry auto-advance; `calcTimeBonus` with server-side clamping; `Score` model extended; `Attempts.jsx` accordion; `Leaderboard.jsx` bonus display; API_CONTRACT finalised |
| `91532d2a` | May 9 | Merge PR #2 — skeleton into main |
| `9fad9912` | May 11 | Merge PR #5 — seed + Zod validation |
| `7911e58f` | May 11 | Merge PR #6 — auth routing integration |
| `9c321788` | May 11 | Merge PR #7 — folder rename |
| `ea64aaa4` | May 13 | Merge PR #8 — full timed-variation quiz engine |
| `e876f059` | May 18 | Merge PR #12 — final integration for submission |

---