# Team documentation index (`Tut4-G4/docs/`)

Use this folder so everyone merges against the same facts: **API shape, routes, env, and “what I changed”**.

| File | Owner | Purpose |
|------|--------|---------|
| [`API_CONTRACT.md`](./API_CONTRACT.md) | Whole team | Canonical HTTP examples; update when request/response bodies change. |
| [`MEMBER_B_HANDOFF.md`](./MEMBER_B_HANDOFF.md) | Member B | Quiz API, FE routes (`/play`, `/history`, `/leaderboard`), seed script, Zod submit validation, dependency matrix, **section 10 change log** (append dated bullets there; no separate B log file). |
| [`MEMBER_A_HANDOFF.md`](./MEMBER_A_HANDOFF.md) | Member A | JWT, auth routes, RHF+Zod login/register, rate limits — **fill in as you merge.** |
| [`MEMBER_C_HANDOFF.md`](./MEMBER_C_HANDOFF.md) | Member C | Admin CRUD, bulk import, `Admin.jsx`, alignment with `requireAuth` + `requireAdmin` — **fill in as you merge.** |
| [`MEMBER_D_HANDOFF.md`](./MEMBER_D_HANDOFF.md) | Member D | Envelope/errors, integration tests, README/diagrams — **fill in as you merge.** |
| [`WHATSAPP_TEAM_UPDATE.md`](./WHATSAPP_TEAM_UPDATE.md) | Anyone | Copy-paste message template for group chat (English). |

## Rules of thumb

1. If your PR changes an endpoint, update **`API_CONTRACT.md`** in the same PR (or immediately after).
2. If your PR is role-sized, append a short section to your **`MEMBER_*_HANDOFF.md`** so others do not need to read the whole diff.
3. Keep `Tut4-G4/` paths relative to the `Tut4-G4/` app root in prose (e.g. `backend/...`, `frontend/...`).
