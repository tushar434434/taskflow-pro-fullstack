# Software Requirements Specification (SRS)
## Project: TaskFlow Pro — Full-Stack Task Manager

### 1. System Overview
- **Architecture:** Decoupled React 18 SPA frontend + Node.js/Express REST API + PostgreSQL 16 (Prisma ORM) + Redis 7 cache-aside & JWT blocklist layer.
- **Authentication & Authorization:** Stateless JWT access tokens (15m), rotating refresh tokens (7d), bcryptjs password hashing, RBAC (USER, ADMIN), and per-user resource ownership checks.

### 2. Core Functional Requirements
- **FR-1 (Auth & RBAC):** Registration, login, token rotation, logout revocation in Redis, profile management, and Admin system metrics dashboard.
- **FR-2 (Task & Subtask CRUD):** Create, edit, prioritize (Urgent, High, Medium, Low), categorize into custom color-coded lists, tag, decompose into subtasks, and soft-delete to Trash.
- **FR-3 (Multi-View & Focus Tools):** List View, Drag-and-Drop Kanban Board, Today/Overdue filter, Upcoming queue, Analytics dashboard, Pomodoro focus timer, and due-date notification engine.

### 3. Non-Functional Requirements
- **NFR-1 (Performance):** Sub-50ms cached reads via Redis (X-Cache: HIT/MISS).
- **NFR-2 (Security):** Helmet HTTP headers, auth endpoint rate limiting, parameterized Prisma queries, and Redis token revocation.
