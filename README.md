# TaskFlow Pro â€” Full-Stack Task Manager (PostgreSQL + Redis + JWT + RBAC)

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
â”œâ”€â”€ docker-compose.yml                # PostgreSQL 16 & Redis 7 containers
â”œâ”€â”€ backend/
â”‚   â”œâ”€â”€ prisma/
â”‚   â”‚   â””â”€â”€ schema.prisma             # Relational DB schema (User, List, Task, Subtask, RefreshToken)
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ config/
â”‚   â”‚   â”‚   â”œâ”€â”€ db.js                 # Prisma Client singleton
â”‚   â”‚   â”‚   â””â”€â”€ redis.js              # Redis client + cache get/set/invalidate helpers
â”‚   â”‚   â”œâ”€â”€ middleware/
â”‚   â”‚   â”‚   â”œâ”€â”€ authMiddleware.js     # JWT verification + Redis blacklist check + RBAC authorize()
â”‚   â”‚   â”‚   â””â”€â”€ errorHandler.js       # Standardized JSON error responses
â”‚   â”‚   â”œâ”€â”€ controllers/
â”‚   â”‚   â”‚   â”œâ”€â”€ authController.js     # Register, Login, Refresh, Logout (Redis revoke), Profile
â”‚   â”‚   â”‚   â”œâ”€â”€ taskController.js     # Cached Task CRUD, Subtasks, Recurrence, Trash/Restore
â”‚   â”‚   â”‚   â”œâ”€â”€ listController.js     # Cached Project Lists CRUD
â”‚   â”‚   â”‚   â””â”€â”€ adminController.js    # ADMIN-only system metrics & user directory
â”‚   â”‚   â”œâ”€â”€ routes/
â”‚   â”‚   â”‚   â”œâ”€â”€ authRoutes.js
â”‚   â”‚   â”‚   â”œâ”€â”€ taskRoutes.js
â”‚   â”‚   â”‚   â”œâ”€â”€ listRoutes.js
â”‚   â”‚   â”‚   â””â”€â”€ adminRoutes.js
â”‚   â”‚   â”œâ”€â”€ utils/
â”‚   â”‚   â”‚   â””â”€â”€ jwtUtils.js           # Sign/verify access & refresh JWTs
â”‚   â”‚   â””â”€â”€ server.js                 # Express app bootstrap
â”‚   â”œâ”€â”€ .env.example
â”‚   â””â”€â”€ package.json
â””â”€â”€ frontend/
    â”œâ”€â”€ src/
    â”‚   â”œâ”€â”€ api/
    â”‚   â”‚   â””â”€â”€ apiClient.js          # Fetch wrapper with auto-refresh on 401 & Bearer injection
    â”‚   â”œâ”€â”€ context/
    â”‚   â”‚   â””â”€â”€ AuthContext.jsx       # Real JWT login/register/logout/profile state
    â”‚   â”œâ”€â”€ components/               # Sidebar, TaskListView, KanbanBoard, TaskModal, Pomodoro, AdminModal, etc.
    â”‚   â””â”€â”€ App.jsx
    â”œâ”€â”€ .env.example
    â””â”€â”€ package.json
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

---

## Screenshots

### Authentication & Split-Screen Editorial UI
![Sign In Screen](docs/screenshots/auth-screen.png)

### Workspace â€” Warm Cream Theme
![Workspace List View](docs/screenshots/workspace-cream.png)

### Kanban Board â€” Espresso Dark Theme
![Kanban Board View](docs/screenshots/kanban-espresso.png)

