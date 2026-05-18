# Individual Contribution Reflection - Admin Functionality

**Name:** Qiyun He   										**Student ID:** 550298490  				

**Project:** COMP5347 Assignment 2 - MERN Quiz Game 		**Main responsibility:** Admin functionality and question management

### Overview of My Contribution

My main contribution was the admin subsystem for quiz question management. I implemented the admin dashboard, admin question API, and database-facing question management flow so an authenticated admin can create, edit, delete, activate/deactivate, and bulk import questions. This allows quiz content to be maintained through the application instead of relying on hard-coded data, while normal players only receive active questions.

### Frontend Design

On the frontend, I built a separate `/admin` dashboard that works with the existing `AdminRoute` protection. The main components are `QuestionForm.jsx` for create/edit with React Hook Form and Zod validation, `QuestionTable.jsx` for listing questions with edit/delete/activate actions, and `BulkImportPanel.jsx` for JSON import. I also used `adminApi.js` to keep API calls separate from UI logic. Pagination, sorting, and status labels were added so the interface remains usable as the question bank grows.

### Backend Design

On the backend, I implemented REST-style admin routes under `/api/admin/questions` for listing, creating, updating, deleting, and bulk importing questions. These routes use the existing `requireAuth` and `requireAdmin` middleware so admin access is enforced on the server, not only in the browser. In `admin.controller.js`, I used Mongoose validation for create/update operations and validated every item in bulk import before insertion. I also followed the shared response envelope pattern so admin API responses stay consistent with the rest of the project.

### Database Design

For the database, I worked with the MongoDB/Mongoose `Question` model used by the admin system. The schema stores `text`, four `options`, `correctIndex`, `active`, `timeLimit`, and timestamps. The `active` field lets admins hide questions from normal quiz sessions without deleting them, while `timeLimit` connects admin-managed questions to the timed quiz variation. The admin subsystem also uses the existing `User.role` value so only users with the `admin` role can manage questions.

### Admin subsystem sequence diagram

```mermaid
sequenceDiagram
    autonumber

    actor Admin
    participant UI as React Admin Page
    participant API as Admin API Helper
    participant Server as Express Admin Routes
    participant Auth as Auth/Admin Middleware
    participant DB as MongoDB

    Admin->>UI: Open /admin
    UI->>UI: Check login state and admin role

    alt Invalid access
        UI-->>Admin: Redirect to login or home
    else Admin access allowed
        UI->>API: Load questions
        API->>Server: GET /api/admin/questions with JWT
        Server->>Auth: Verify JWT and admin role
        Auth-->>Server: Access allowed
        Server->>DB: Read all questions
        DB-->>Server: Return question list
        Server-->>UI: Display admin dashboard
    end

    Admin->>UI: Manage questions
    Note right of UI: Frontend validates form input
    UI->>API: Send create/edit/delete/toggle/bulk import request
    API->>Server: Admin request with JWT
    Server->>Auth: Verify JWT and admin role
    Auth-->>Server: Access allowed
    Note right of Server: Backend validates request data
    Server->>DB: Update Question collection
    DB-->>Server: Return saved result
    Server-->>UI: Success or error response
    UI-->>Admin: Refresh question table
```

### Challenges and Design Decisions

One challenge was deciding where validation should happen. At the beginning, I only thought about adding validation on the frontend because it gives admins immediate feedback while they are filling out the question form. However, through later learning and knowledge from other courses, I realised that validation must exist on both the frontend and backend to protect data security and integrity. A user could bypass the frontend completely and call the API directly using Postman or another tool, so the backend cannot simply trust the browser. Because of this, I kept frontend validation for usability and also relied on backend/Mongoose validation to prevent invalid question data from being saved to the database.

Another design decision was how to implement bulk import. I decided that the backend should validate all imported questions before inserting them. This prevents partially valid imports from silently creating an inconsistent question set. If the import data has a problem, the API returns an error instead of saving only some of the questions.

I also had to think about admin usability. A basic CRUD form would meet the minimum requirement, but it could become hard to use as the question bank grows. Because of this, I added table pagination, sorting, status labels, and clear action buttons. These details make the admin interface more practical for repeated use.


### Git Commit History

Some earlier commits used the original `backend/` and `frontend/` paths before the final `Tut4-G4/` restructure.

| Category | Commits | Contribution summary |
|---|---|---|
| Foundation and data model | `f3db539`, `1bf9b32` | Set up the MERN base and added the first `Question` model with timed-question fields. |
| Backend admin API | `7956f45`, `154cb46`, `802b9d6` | Implemented admin question CRUD routes/controllers and aligned question fields with the team contract. |
| Frontend admin dashboard | `10e5767`, `3e43afe`, `8da4efd`, `2fef0a8` | Built the admin page, form, table, API wrapper, pagination/sorting, and responsive layout refinements. |
| Bulk import | `bf25771` | Added JSON file upload support for bulk question import. |
| Documentation and handoff | `12cbbd0`, `d8d11a2`, `b820eb7`, `9a56275` | Added API testing guide, integration notes, explanatory comments, and handoff documentation. |
| Integration support | `0d1aa6a` | Merged the admin feature branch into an integration branch for final project assembly. |
