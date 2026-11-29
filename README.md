# TaskFlow Pro — Full-Stack Task Manager (PostgreSQL + Redis + JWT + RBAC)

A complete, production-structured full-stack implementation of **TaskFlow Pro** aligned with the Software Requirements Specification (SRS).

## Architecture & Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Database** | **PostgreSQL 16 + Prisma ORM** | Relational storage for Users, RefreshTokens, Lists, Tasks, and Subtasks |
| **Caching & Revocation** | **Redis 7 (`ioredis`)** | Cache-aside task/list queries (`TTL: 60s`) + JWT token blocklist on logout |
| **Authentication** | **JWT (Access + Refresh Tokens)** | Short-lived `15m` Bearer access tokens + `7d` rotating refresh tokens (`bcryptjs` hashed passwords) |
| **Authorization** | **Middleware + RBAC + Ownership Guards** | Role-Based Access Control (`USER`, `ADMIN`) + resource-level ownership verification |
| **Backend API** | **Node.js + Express** | Modular REST API with rate limiting, Helmet security headers, and centralized error handling |
| **Frontend Client** | **React 18 + Vite + Tailwind CSS** | Full-stack client wired to `/api/*` with automatic JWT token refresh & session persistence |

---

## Project Structure

```text
taskflow-pro-fullstack/
├── docker-compose.yml                # PostgreSQL 16 & Redis 7 containers
├── backend/
│   ├── prisma/
│   │   └── schema.prisma             # Relational DB schema (User, List, Task, Subtask, RefreshToken)
│   ├── src/
│   │   ├── config/
│   │   │   ├── db.js                 # Prisma Client singleton
│   │   │   └── redis.js              # Redis client + cache get/set/invalidate helpers
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT verification + Redis blacklist check + RBAC authorize()
│   │   │   └── errorHandler.js       # Standardized JSON error responses
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, Login, Refresh, Logout (Redis revoke), Profile
│   │   │   ├── taskController.js     # Cached Task CRUD, Subtasks, Recurrence, Trash/Restore
│   │   │   ├── listController.js     # Cached Project Lists CRUD
│   │   │   └── adminController.js    # ADMIN-only system metrics & user directory
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── taskRoutes.js
│   │   │   ├── listRoutes.js
│   │   │   └── adminRoutes.js
│   │   ├── utils/
│   │   │   └── jwtUtils.js           # Sign/verify access & refresh JWTs
│   │   └── server.js                 # Express app bootstrap
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── apiClient.js          # Fetch wrapper with auto-refresh on 401 & Bearer injection
    │   ├── context/
    │   │   └── AuthContext.jsx       # Real JWT login/register/logout/profile state
    │   ├── components/               # Sidebar, TaskListView, KanbanBoard, TaskModal, Pomodoro, AdminModal, etc.
    │   └── App.jsx
    ├── .env.example
    └── package.json
```

---

## Quick Start Guide

### 1. Start PostgreSQL & Redis
```bash
docker-compose up -d
```

### 2. Configure & Run the Backend API
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```
The API server runs at `http://localhost:5000`.

### 3. Run the React Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.
