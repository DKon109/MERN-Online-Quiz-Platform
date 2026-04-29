# API Documentation

All responses use the same envelope:

```json
{
  "success": true,
  "message": "Success",
  "data": {},
  "error": null
}
```

or

```json
{
  "success": false,
  "message": "Error message",
  "data": null,
  "error": "Error details"
}
```

## Health API

### GET `/api/health`
- Auth: No
- Description: Check server runtime state and MongoDB connection state

## Auth APIs

### POST `/api/auth/register`
- Auth: No
- Description: Register new user
- Body:

```json
{
  "username": "Alice",
  "email": "alice@example.com",
  "password": "secret123"
}
```

### POST `/api/auth/login`
- Auth: No
- Description: Login and get JWT token
- Body:

```json
{
  "email": "alice@example.com",
  "password": "secret123"
}
```

### GET `/api/auth/me`
- Auth: User/Admin
- Description: Verify token and get current user

## Quiz APIs

### GET `/api/quiz/questions`
- Auth: User/Admin
- Description: Get 6 random active questions (without correct answers)

### POST `/api/quiz/submit`
- Auth: User/Admin
- Description: Submit quiz answers and get review mode result
- Body:

```json
{
  "answers": [
    {
      "questionId": "65f0c4d5f9...",
      "selectedAnswer": "Option A"
    }
  ]
}
```

### GET `/api/quiz/attempts`
- Auth: User/Admin
- Description: Get my past attempts

### GET `/api/quiz/leaderboard`
- Auth: User/Admin
- Description: Get top 20 attempts sorted by highest score

### GET `/api/history`
- Auth: User/Admin
- Description: Alias route for `/api/quiz/attempts` (recommended for integration consistency)

### GET `/api/leaderboard`
- Auth: User/Admin
- Description: Alias route for `/api/quiz/leaderboard` (recommended for integration consistency)

## Admin APIs

### GET `/api/admin/questions`
- Auth: Admin
- Description: Get all questions (active + inactive)

### POST `/api/admin/questions`
- Auth: Admin
- Description: Create a question

```json
{
  "questionText": "What is React?",
  "options": ["Library", "Database", "Browser", "OS"],
  "correctAnswer": "Library",
  "explanation": "React is a UI library.",
  "isActive": true
}
```

### PUT `/api/admin/questions/:id`
- Auth: Admin
- Description: Update a question

### DELETE `/api/admin/questions/:id`
- Auth: Admin
- Description: Delete a question

### PATCH `/api/admin/questions/:id/toggle`
- Auth: Admin
- Description: Toggle active/inactive

### POST `/api/admin/questions/bulk-import`
- Auth: Admin
- Description: Bulk import by JSON array

```json
{
  "questions": [
    {
      "questionText": "What is Node.js?",
      "options": ["Runtime", "Database", "Framework", "Browser"],
      "correctAnswer": "Runtime",
      "explanation": "Node.js is a JavaScript runtime.",
      "isActive": true
    }
  ]
}
```
