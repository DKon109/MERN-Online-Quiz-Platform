# Individual Contribution Reflection - System Integration, Validation, and Robustness

## 1. Primary subsystem responsibility

I was primarily responsible for system integration, validation, robustness, final testing, and documentation support. My work was not to claim ownership of the whole MERN quiz game, but to help connect the parts built by teammates into one stable final version. I focused on whether the React frontend and Express/MongoDB backend behaved consistently together, especially around authentication, admin access, quiz play, leaderboard, history, and question status. I also supported README/setup instructions and demo readiness so the project could be cloned and run more reliably before submission.

## 2. Implementation details

In practical terms, I checked the shared API contract across the codebase. The backend uses `sendSuccess` and `sendError` in `backend/utils/envelope.js`, while the frontend `apiFetch` in `frontend/src/api/api.js` expects the same `{ success, data?, error? }` shape. I checked that auth state from `AuthContext.jsx` matched backend routes such as `/api/auth/login` and `/api/auth/me`, and that `AdminRoute.jsx` and `admin.routes.js` both enforced role-based access. I also checked quiz integration: `quiz.controller.js` only loads active questions, validates submitted question IDs, rejects inactive questions, stores scores, and feeds leaderboard/history views. For admin behaviour, I checked `adminApi.js`, `Admin.jsx`, and the question table flow for create, update, delete, bulk import, and active/inactive status changes. I also verified that `backend/package.json` includes `seed:admin` and `seed:questions`, and that README/setup instructions explain the expected local run steps.

## 3. Major technical challenge and resolution

The clearest technical challenge in the local history was final branch and folder consistency. The commit history shows duplicated root-level `backend/` and `frontend/` folders being cleaned while the real project was consolidated under `Tut4-G4/`. This mattered because a fresh clone could easily run the wrong folder or miss the admin account needed for the demo. The resolution was to consolidate the integrated version, clean duplicate files, and add/verify seed admin setup. This is supported by commits `3ced79d` (`integrate admin features and clean duplicate project folders`), `6795629` (`Clean unresolved README merge markers`), and `841a871` (`Add admin seed script and clean project files`).

Relevant code from `backend/scripts/seedAdmin.js`:

```js
const email = (process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL).toLowerCase();
await User.findOneAndUpdate(
  { email },
  { $set: { passwordHash, role: "admin" }, $setOnInsert: { username, email } },
  { new: true, runValidators: true, setDefaultsOnInsert: true, upsert: true }
);
```

This made the admin login reproducible instead of depending on one developer's local database.

## 4. Mermaid sequence diagram

```mermaid
sequenceDiagram
    participant Admin
    participant React as React frontend
    participant API as Express API
    participant Auth as Auth/Admin middleware
    participant DB as MongoDB

    Admin->>React: Login and open admin dashboard
    React->>API: POST /api/auth/login
    API->>DB: Validate user and role
    API-->>React: JWT + user role
    React->>API: PATCH /api/admin/questions/:id
    API->>Auth: requireAuth + requireAdmin
    Auth-->>API: valid admin request
    API->>DB: Update question active/status fields
    DB-->>API: Saved question
    API-->>React: { success, data }
    React->>API: GET /api/quiz/session
    API->>DB: Find active questions only
    API-->>React: Playable question set
```

## 5. Git commit history analysis

I ran `git log --all` and checked authors. The local history shows 3 commits under `Yang Junkai` and 8 integration-branch commits under `KJK-719`, which I identified from context. Only 11 meaningful commits could be clearly linked, so I did not invent extra hashes.

| Hash | Commit message | Contribution and meaning |
|---|---|---|
| `e385d45` | Merge pull request #9 from jkim0498/fix/rate-limit-message-memberA | Integrated an auth rate-limit response fix so errors stayed clearer for frontend handling. |
| `1966e76` | Merge pull request #10 from jkim0498/fix/form-label-contrast-memberA | Brought a frontend accessibility/polish fix into the final branch. |
| `f64fc43` | Merge pull request #11 from jkim0498/docs/memberA-reflection-pdf-memberA | Supported final documentation/submission integration for teammate reflection files. |
| `ec4daf4` | Polish user-facing UI | Made small demo-facing UI polish without redesigning teammate-owned frontend work. |
| `841a871` | Add admin seed script and clean project files | Added reproducible admin setup and cleaned files for fresh-machine running. |
| `3ced79d` | integrate admin features and clean duplicate project folders | Consolidated admin frontend/backend work into the final project structure. |
| `de0baf6` | Merge remote-tracking branch 'origin/feature/member-c-admin-system' into integration-final | Pulled admin question-management work into the integration branch. |
| `c4e5ef9` | Merge remote-tracking branch 'origin/docs/memberA-handoff-memberA' into integration-final | Integrated teammate handoff documentation into the final branch. |
| `512ab10` | docs: add assignment requirements file | Kept assignment requirements visible for validation and final checking. |
| `6795629` | Clean unresolved README merge markers | Fixed README merge-marker cleanup so setup documentation was readable. |
| `c4e05e5` | Add team integration reference pack for early alignment | Added early reference material for API routes, response shape, and integration expectations. |

## 6. Design decision reflection related to the approved variation

For the approved quiz game variation, the main integration decisions were about keeping admin management and normal user play separated but consistent. Admin users could manage questions, including active/inactive status, while normal users should only receive active questions in the quiz flow. Leaderboard and history needed to reflect submitted quiz results consistently, including base score and time bonus. I also supported the seed admin setup because role-based access is hard to demo if a fresh database has no admin user.

## 7. Personal reflection

This project taught me that MERN integration is not just connecting endpoints. Small differences in response shape, environment setup, seed data, or branch structure can break the whole demo. I learned more about checking frontend/backend consistency, testing from a fresh clone, using GitHub branches carefully, and documenting setup steps clearly. Overall, my role was to help make the team's separate work stable, testable, and ready for submission.
