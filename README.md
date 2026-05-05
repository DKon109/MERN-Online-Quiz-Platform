<<<<<<< HEAD
# COMP5347_Web_Application_Developmen
USYD_Semester2
=======
# COMP5347_Assin2
# COMP5347 Assignment 2 - Project Analysis and Team Allocation (4 Members)

## 1) Project Overview

This assignment requires building a **MERN stack single-player online quiz game** with:

- A **player interface** (quiz taking, score, history, leaderboard)
- A **separate admin interface** (question management)

The focus is on:

- Correct architecture and client-server interaction
- Authentication and authorization
- Robustness, validation, and security
- Correct implementation of required mechanics

## 2) Core Functional Requirements

### Player Features

- Register, log in, and log out
- Take a quiz (6-10 questions, sequential flow)
- Each question has exactly 4 options and 1 correct answer
- One submission per question (cannot change after submit)
- Receive immediate final score
- View own past attempts
- View leaderboard

### Admin Features

- Log in via dedicated admin interface
- Create, edit, delete questions
- Toggle question active/inactive status
- Bulk import questions via JSON textarea with validation

### Game Mechanics (Fixed)

- +1 point for each correct answer
- No negative marking, no advanced scoring
- Save quiz attempts after completion
- Questions must be shuffled for each attempt
- Leaderboard sorted by highest scores (ties allowed)

## 3) Mandatory Variation (Choose Exactly One)

Each group must choose one approved variation and implement it fully:

- Timed questions
- Categorized quizzes
- Image-based questions
- Review mode after completion

Without an approved variation, marks for quiz logic/mechanics are capped.

## 4) Technical Constraints

- Backend: Node.js + Express, clear separation (routes/controllers/models/services)
- Database: MongoDB + Mongoose
- Frontend: React (functional components)
- State management: React Context + useReducer (or Zustand)
- Forms: React Hook Form + Zod (required)
- Authentication: JWT + protected routes
- Security: basic rate limiting on login and quiz submit
- Validation: server-side input validation required
- API response envelope must be consistent:
  - `{ success: boolean, data?: any, error?: string }`
- Dark mode with persistence in localStorage (player + admin)

## 5) Recommended 4-Person Team Allocation

> Important: Every member should contribute to both frontend and backend, while owning one primary subsystem.

### Member A - Auth & Security Lead

- Owns authentication and authorization
- Implements JWT, password hashing, auth/admin middleware
- Adds login rate limiting and core security middleware
- FE contribution: login/register pages with RHF + Zod

### Member B - Quiz Engine & Variation Lead

- Owns quiz lifecycle (start, answer, submit, scoring, persistence)
- Implements shuffle logic and variation-specific mechanics
- FE contribution: quiz flow UI + state management
- BE contribution: quiz routes/controllers/services

### Member C - Admin System Lead

- Owns admin panel and question management
- Implements question CRUD, active toggle, bulk JSON import
- Integrates variation-related question fields
- FE contribution: admin forms and tables

### Member D - Integration, Robustness & Documentation Lead

- Owns cross-module integration and correctness
- Ensures consistent API envelope and error handling
- Handles leaderboard/history completion and edge-case validation
- Owns README architecture diagram, API docs, and demo readiness

## 6) Why This Allocation Works

- Functional-domain ownership reduces blocking and merge conflicts
- Everyone naturally contributes to FE + BE (meets assessment expectation)
- Variation ownership is clear (reduces rubric risk)
- Integration and robustness are explicitly owned (critical for final week)

## 7) Key Decisions to Finalize Early

- Select one variation and confirm with tutor
- Decide leaderboard policy:
  - all attempts, or
  - best attempt per user
- Finalize core Mongo models (`User`, `Question`, `Score`)
- Freeze API contracts early
- Agree on branch strategy and PR review rules
- Define commit expectations per member (for individual reflection evidence)

## 8) Suggested 4-Week Execution Plan

### Week 1

- Confirm variation
- Finalize architecture, models, and API contracts
- Implement auth foundation

### Week 2

- Build quiz core flow and variation
- Build admin CRUD baseline

### Week 3

- Complete bulk import, leaderboard, history
- Add validation, rate limiting, and security checks
- Begin integration testing

### Week 4

- Bug fixes and robustness pass
- Finalize README, diagrams, API documentation
- Demo rehearsal (all members present different parts)

## 9) Deliverable Checklist (Group)

- Full repository (frontend + backend) with clean commit history
- Comprehensive README with setup and architecture diagram
- Variation explanation and design rationale
- Team role breakdown with commit evidence links
- API documentation (Swagger/OpenAPI or clear Postman export)
- Group coversheet
- Individual reflection from each member
- Final demo showing variation clearly
>>>>>>> f7d55113e337ae01f46f7f245c709335eccc9450
