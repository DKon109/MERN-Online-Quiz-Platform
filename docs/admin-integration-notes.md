# Admin System Integration Notes

This document records how the Member C Admin System should be integrated with
the team skeleton later.

The current Member C branch is intentionally still a standalone working branch.
It contains a complete Admin backend API and a working Admin frontend dashboard,
but it has not yet been migrated into the shared `jay/` project structure.

## Current Member C Status

Implemented in this branch:

- Question model
- Admin question CRUD APIs
- Active/inactive toggle API
- Bulk import API with validation errors
- Admin API testing guide
- Admin Question Management frontend dashboard
- React Hook Form + Zod validation for the Admin question form
- Frontend design documentation

Current standalone paths:

```txt
backend/
frontend/
docs/admin-api-testing.md
frontend/docs/admin-frontend-design.md
```

Current Admin question field contract:

```txt
text
questionCategory
options
correctIndex
timeLimit
active
```

## Backend Integration Target

The team skeleton currently keeps backend files under:

```txt
jay/backend
```

The final Admin backend integration should move or adapt the current Member C
logic into:

```txt
jay/backend/models/Question.js
jay/backend/controllers/admin.controller.js
jay/backend/routes/admin.routes.js
```

The team backend route structure uses:

```js
app.use("/api/admin", adminRoutes);
```

Therefore Admin question routes should be available under:

```txt
/api/admin/questions
```

## Auth and Admin Protection

The team auth branch already defines:

```txt
jay/backend/middleware/auth.middleware.js
jay/backend/middleware/admin.middleware.js
```

The Admin routes should use the team middleware:

```js
router.use(requireAuth, requireAdmin);
```

Expected request header:

```txt
Authorization: Bearer <token>
```

Expected JWT payload:

```js
{
  id: "MongoDB user id",
  username: "username",
  role: "player or admin"
}
```

Admin access depends on:

```js
req.user.role === "admin"
```

The current standalone Member C backend does not duplicate this middleware,
because auth is owned by Member A and should be integrated from the team
skeleton later.

## Frontend Integration Target

The team skeleton currently keeps frontend files under:

```txt
jay/frontend
```

The final Admin frontend integration should move or adapt the current Member C
frontend files into:

```txt
jay/frontend/src/pages/Admin.jsx
jay/frontend/src/components/QuestionForm.jsx
jay/frontend/src/components/QuestionTable.jsx
jay/frontend/src/components/BulkImportPanel.jsx
```

The team frontend already protects the Admin page with:

```jsx
<AdminRoute>
  <Admin />
</AdminRoute>
```

The final route should remain:

```txt
/admin
```

## Frontend API Integration

The current standalone branch uses:

```txt
frontend/src/api/adminApi.js
```

with Axios.

The team skeleton already has:

```txt
jay/frontend/src/api/api.js
```

and exposes:

```js
apiFetch(path, options)
```

During final integration, Admin API calls should use `apiFetch` instead of a
separate Axios client, because `apiFetch` already:

- Uses `VITE_API_URL`
- Reads the JWT token from `localStorage`
- Adds the `Authorization: Bearer <token>` header
- Handles non-2xx API responses consistently

Example final API call:

```js
apiFetch("/admin/questions")
```

## Route Naming Notes

The current Member C branch uses:

```txt
GET    /api/admin/questions
POST   /api/admin/questions
PUT    /api/admin/questions/:id
DELETE /api/admin/questions/:id
PATCH  /api/admin/questions/:id/toggle
POST   /api/admin/questions/bulk-import
```

The team API contract currently mentions:

```txt
PATCH /api/admin/questions/:id
POST  /api/admin/questions/bulk
```

Before final merge, the team should confirm the final route names.

Member C recommendation:

```txt
PUT    /api/admin/questions/:id
PATCH  /api/admin/questions/:id/toggle
POST   /api/admin/questions/bulk-import
```

Reason:

- `PUT` clearly represents full question update.
- `/toggle` clearly represents only changing `active`.
- `/bulk-import` is clearer than `/bulk` for JSON textarea import.

## Styling and Dark Mode Notes

The team dark mode branch defines global CSS variables and a `ThemeProvider`.

During final integration, the Admin dashboard styles should avoid hard-coded
theme-specific colors where possible and should be adapted to the team variables,
such as:

```txt
--bg
--surface
--text
--text-muted
--border
--link
--error
```

This will allow the Admin page to work properly in both light and dark mode.

## Known Difference From Team Skeleton

Current standalone branch:

```txt
backend/
frontend/
```

Team skeleton:

```txt
jay/backend/
jay/frontend/
```

This is intentional for now because the team is developing in separate branches.
Before the final merge, the Member C implementation should be migrated into the
shared `jay/` structure.

## Suggested Final Integration Order

1. Confirm final Admin route names with the team.
2. Move/adapt the Question model fields into `jay/backend/models/Question.js`.
3. Move/adapt Admin controller logic into `jay/backend/controllers/admin.controller.js`.
4. Keep `requireAuth` and `requireAdmin` in `jay/backend/routes/admin.routes.js`.
5. Move/adapt Admin frontend components into `jay/frontend/src`.
6. Replace the standalone Axios Admin API client with team `apiFetch`.
7. Mount the Admin page under the existing `/admin` route.
8. Adjust Admin CSS to use team theme variables.
9. Re-test Admin CRUD, toggle, bulk import, and admin-only access.
