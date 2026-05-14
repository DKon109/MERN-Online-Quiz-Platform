# Member C Admin Integration Notes

This note summarizes the important details for integrating the Member C admin
system into the final `Tut4-G4` application.

## Current Location

The tested Member C implementation currently lives in the root-level standalone
project folders:

- `backend/`
- `frontend/`
- `docs/admin-api-testing.md`
- `docs/admin-integration-notes.md`
- `frontend/docs/admin-frontend-design.md`

The final team application is under `Tut4-G4/`, so the admin implementation
should be migrated into the `Tut4-G4` structure rather than running the
root-level standalone project as the final app.

## Backend Integration Targets

Move or adapt the admin backend logic into:

- `Tut4-G4/backend/controllers/admin.controller.js`
- `Tut4-G4/backend/routes/admin.routes.js`
- `Tut4-G4/backend/models/Question.js`

The `Tut4-G4` admin routes already use:

- `requireAuth`
- `requireAdmin`

Those protections should be kept. The admin frontend should call these routes
with a valid admin JWT.

## Question Field Contract

The admin system uses the following question fields:

- `text`
- `questionCategory`
- `options`
- `correctIndex`
- `timeLimit`
- `active`
- `createdAt`
- `updatedAt`

Please keep `questionCategory` during integration. It is used by the admin UI
for categorizing and filtering-style grouping of questions.

## API Contract Alignment

The standalone Member C admin API currently uses:

- `GET /api/admin/questions`
- `POST /api/admin/questions`
- `PUT /api/admin/questions/:id`
- `DELETE /api/admin/questions/:id`
- `PATCH /api/admin/questions/:id/toggle`
- `POST /api/admin/questions/bulk-import`

The `Tut4-G4` API contract currently documents:

- `GET /api/admin/questions`
- `POST /api/admin/questions`
- `PATCH /api/admin/questions/:id`
- `DELETE /api/admin/questions/:id`
- `POST /api/admin/questions/bulk`

Recommended final alignment:

- Use `PATCH /api/admin/questions/:id` for updates to match the team contract.
- Use `POST /api/admin/questions/bulk` for bulk import to match the team contract.
- Add `PATCH /api/admin/questions/:id/toggle` for active/inactive toggling.

If any final endpoint names change, update `Tut4-G4/docs/API_CONTRACT.md` in
the same integration work.

## Frontend Integration Targets

Move or adapt the admin frontend into:

- `Tut4-G4/frontend/src/pages/Admin.jsx`
- `Tut4-G4/frontend/src/components/QuestionForm.jsx`
- `Tut4-G4/frontend/src/components/QuestionTable.jsx`
- `Tut4-G4/frontend/src/components/BulkImportPanel.jsx`
- `Tut4-G4/frontend/src/api/adminApi.js`

The standalone admin frontend uses Axios without authentication. In `Tut4-G4`,
the admin API wrapper should use:

- `Tut4-G4/frontend/src/api/api.js`
- `apiFetch(...)`

This is important because `apiFetch` automatically attaches:

```text
Authorization: Bearer <token>
```

Without this change, `Tut4-G4` admin routes will fail because they are protected
by `requireAuth` and `requireAdmin`.

## Bulk Import Notes

Bulk import supports two frontend inputs:

- Paste JSON into the textarea.
- Upload a `.json` file.

The JSON file upload is frontend-only. The browser reads the selected file text
and places it into the same textarea. The final import still uses the same bulk
API request. No separate backend file-upload endpoint is required.

The sample JSON file for testing this feature is:

- `frontend/docs/bulk-import-json-test.json`

## Backend Validation Notes

The Member C backend validates:

- exactly 4 options
- no duplicate options
- `correctIndex` from 0 to 3
- `timeLimit` within the allowed timed-question range
- all-or-nothing bulk import validation before insertion

These validation rules should be preserved when moving the logic into
`Tut4-G4/backend/controllers/admin.controller.js` and
`Tut4-G4/backend/models/Question.js`.

## Merge Notes

A local integration branch was tested with:

- base: latest `origin/main`
- merged branch: `origin/feature/member-c-admin-system`

The only merge conflict observed was `.gitignore`. The resolved version should
include:

```gitignore
node_modules/
dist/
.env
.DS_Store
npm-debug.log*
```

There is also an existing issue in `origin/main`: the root `README.md` contains
conflict markers (`<<<<<<<`, `=======`, `>>>>>>>`). This was already present in
main and should be cleaned before final submission.

## Retest Checklist After Integration

After the admin work is integrated into `Tut4-G4`, retest:

- admin login and `/admin` route protection
- list questions
- create question
- edit question
- toggle active/inactive
- delete question
- bulk import by pasted JSON
- bulk import by uploaded JSON file
- validation errors for duplicate options and invalid bulk import items
