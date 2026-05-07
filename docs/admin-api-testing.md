# Step 5 - Admin Question API Testing Guide

This document describes how to verify the Member C Admin Question backend APIs.

## Prerequisites

- MongoDB is running locally.
- Backend dependencies have been installed with `npm install`.
- The backend server is started from the `backend` folder.

```bash
cd backend
npm run start
```

If PowerShell blocks `npm`, use:

```bash
npm.cmd run start
```

The backend should run on:

```txt
http://localhost:5000
```

## Health Check

Request:

```txt
GET http://localhost:5000/api/health
```

Expected response:

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "quiz-game-backend"
  }
}
```

## Question Field Contract

The Admin Question APIs use the team skeleton/API contract field names:

```txt
text
questionCategory
options
correctIndex
timeLimitSeconds
active
```

Do not use the old field names:

```txt
questionText
correctAnswer
isActive
```

## 1. Create Question

Request:

```txt
POST http://localhost:5000/api/admin/questions
Content-Type: application/json
```

Body:

```json
{
  "text": "What does MERN stand for?",
  "questionCategory": "MERN",
  "options": [
    "MongoDB, Express, React, Node.js",
    "MySQL, Express, Ruby, Node.js",
    "MongoDB, Ember, React, Next.js",
    "MariaDB, Express, React, NestJS"
  ],
  "correctIndex": 0,
  "timeLimitSeconds": 30,
  "active": true
}
```

Expected result:

- `success` is `true`.
- `data` contains the created question.
- `data._id` is the MongoDB question id.

## 2. List Questions

Request:

```txt
GET http://localhost:5000/api/admin/questions
```

Expected result:

- `success` is `true`.
- `data` is an array of questions.
- Newly created questions appear in the array.

## 3. Update Question

Request:

```txt
PUT http://localhost:5000/api/admin/questions/:id
Content-Type: application/json
```

Replace `:id` with a question `_id` returned by the create or list API.

Body:

```json
{
  "text": "Updated MERN question",
  "questionCategory": "MERN",
  "options": [
    "MongoDB, Express, React, Node.js",
    "MySQL, Express, Ruby, Node.js",
    "MongoDB, Ember, React, Next.js",
    "MariaDB, Express, React, NestJS"
  ],
  "correctIndex": 0,
  "timeLimitSeconds": 45,
  "active": true
}
```

Expected result:

- `success` is `true`.
- The returned question contains the updated values.
- `timeLimitSeconds` is `45`.

## 4. Toggle Question Active Status

Request:

```txt
PATCH http://localhost:5000/api/admin/questions/:id/toggle
```

No request body is required.

Expected result:

- `success` is `true`.
- `active` changes from `true` to `false`, or from `false` to `true`.

## 5. Delete Question

Request:

```txt
DELETE http://localhost:5000/api/admin/questions/:id
```

Expected result:

- `success` is `true`.
- The deleted question is returned in `data`.
- The deleted question no longer appears in `GET /api/admin/questions`.

## 6. Bulk Import Questions

Request:

```txt
POST http://localhost:5000/api/admin/questions/bulk-import
Content-Type: application/json
```

Body:

```json
{
  "questions": [
    {
      "text": "Which runtime does MERN use?",
      "questionCategory": "Node.js",
      "options": ["Node.js", "Python", "PHP", "Java"],
      "correctIndex": 0,
      "timeLimitSeconds": 45,
      "active": true
    },
    {
      "text": "Which library is used for UI in MERN?",
      "questionCategory": "React",
      "options": ["React", "Django", "Laravel", "Rails"],
      "correctIndex": 0,
      "timeLimitSeconds": 30,
      "active": true
    }
  ]
}
```

Expected result:

- `success` is `true`.
- `data` is an array of inserted questions.

## 7. Validation Error Test

Use an invalid `timeLimitSeconds` value, such as `3`.

Request:

```txt
POST http://localhost:5000/api/admin/questions/bulk-import
Content-Type: application/json
```

Body:

```json
{
  "questions": [
    {
      "text": "Invalid time question",
      "questionCategory": "Validation",
      "options": ["A", "B", "C", "D"],
      "correctIndex": 0,
      "timeLimitSeconds": 3,
      "active": true
    }
  ]
}
```

Expected response:

```json
{
  "success": false,
  "error": "Bulk import validation failed",
  "data": {
    "errors": [
      {
        "index": 0,
        "errors": ["Time limit must be at least 5 seconds"]
      }
    ]
  }
}
```

## MongoDB Compass Verification

Connect with:

```txt
mongodb://127.0.0.1:27017
```

Open:

```txt
quiz_game -> questions
```

New documents should contain:

```txt
text
questionCategory
options
correctIndex
timeLimitSeconds
active
createdAt
updatedAt
```

Older test documents may still contain previous field names, such as `questionText`,
`correctAnswer`, and `isActive`. New requests should use the current contract fields.
