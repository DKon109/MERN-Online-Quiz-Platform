# Admin Frontend Design Notes

This document summarizes the Member C Admin frontend work for the quiz game.

## Purpose

The Admin frontend provides a working question management dashboard for the
backend Admin Question APIs. It allows an admin user to manage quiz questions
without using Postman or MongoDB Compass directly.

The page currently focuses on the Member C responsibility:

- List all questions
- Create a question
- Edit a question
- Delete a question
- Toggle a question between active and inactive
- Bulk import questions from JSON
- Display frontend and backend validation errors

## Field Contract

The frontend follows the current team question field contract:

```txt
text
questionCategory
options
correctIndex
timeLimit
active
```

These fields align with the team skeleton for `text`, `options`,
`correctIndex`, and `active`, while keeping `questionCategory` for Admin
classification and `timeLimit` for the Timed Questions variation.

Older field names are intentionally not used:

```txt
questionText
correctAnswer
timeLimitSeconds
isActive
```

## File Structure

The Admin frontend is split into small files by responsibility:

```txt
frontend/src/api/adminApi.js
frontend/src/pages/Admin.jsx
frontend/src/components/QuestionForm.jsx
frontend/src/components/QuestionTable.jsx
frontend/src/components/BulkImportPanel.jsx
frontend/src/App.jsx
frontend/src/styles.css
```

## API Layer

`frontend/src/api/adminApi.js` contains the API functions used by the page:

```txt
getQuestions()
createQuestion(payload)
updateQuestion(id, payload)
deleteQuestion(id)
toggleQuestion(id)
bulkImportQuestions(questions)
```

This file centralizes the endpoint URLs so the page and components do not need
to know the exact API paths.

The API base URL is:

```txt
import.meta.env.VITE_API_URL || "http://localhost:5000/api"
```

This makes local development work by default while still allowing a future
`.env` file to override the backend URL.

## Admin Page

`frontend/src/pages/Admin.jsx` is the main container for the dashboard.

It owns the page state:

- `questions` - the current question list
- `editingQuestion` - the question currently being edited
- `isLoading` - list loading state
- `isSaving` - create/update state
- `isBulkImporting` - bulk import state
- `error` - error message shown to the user
- `success` - success message shown to the user

It also coordinates all backend operations:

- Load questions on page mount
- Create or update from the form
- Delete from the table
- Toggle active status from the table
- Bulk import from the JSON panel

This keeps the child components mostly presentational and easier to test or
replace later.

## Question Form

`frontend/src/components/QuestionForm.jsx` handles create and edit operations.

It uses the required assignment libraries:

```txt
react-hook-form
zod
@hookform/resolvers
```

The Zod schema performs frontend validation before data is sent to the backend:

- `text` is required
- `questionCategory` is required
- `options` must contain exactly 4 non-empty strings
- `correctIndex` must be an integer from 0 to 3
- `timeLimit` must be an integer from 5 to 120
- `active` must be a boolean

When an existing question is selected for editing, the form is reset with that
question's current values. When editing is cancelled, the form returns to its
default create mode.

## Question Table

`frontend/src/components/QuestionTable.jsx` displays all questions in a table.

It shows:

- Question text
- Options preview
- Category
- Correct answer index
- Time limit
- Active/inactive status
- Edit, toggle, and delete actions

The table does not call the API directly. Instead, it receives callback props
from `Admin.jsx`. This keeps API logic in one place.

## Bulk Import Panel

`frontend/src/components/BulkImportPanel.jsx` provides a JSON textarea for
bulk importing questions.

It accepts either:

```json
[
  {
    "text": "Question text",
    "questionCategory": "General",
    "options": ["A", "B", "C", "D"],
    "correctIndex": 0,
    "timeLimit": 30,
    "active": true
  }
]
```

or an object containing a `questions` array:

```json
{
  "questions": []
}
```

The panel parses JSON on the frontend first. Backend validation still remains
the source of truth for data correctness.

## Styling Approach

`frontend/src/styles.css` provides a simple dashboard layout with:

- Responsive two-column layout
- Card-style form and table sections
- Table overflow handling for smaller screens
- Clear success and error messages
- Basic active/inactive status pills
- Mobile-friendly single-column layout

The styling is intentionally practical and restrained because the Admin page is
an operational tool rather than a marketing page.

## Current Limitations

This frontend is not yet connected to team authentication.

At the moment:

- The page is rendered directly from `App.jsx`
- Admin-only route protection is not applied yet
- API requests do not attach JWT tokens yet

These are expected to be handled in the later auth/admin integration step.

When integrating with the team frontend skeleton, this page should eventually be
mounted under:

```txt
/admin
```

and protected by the team's `AdminRoute`.

## How to Run

Start the backend:

```bash
cd backend
npm.cmd run start
```

Start the frontend:

```bash
cd frontend
npm.cmd run dev
```

Open:

```txt
http://localhost:5173
```

The Admin Dashboard should load and call the backend Admin Question APIs.
