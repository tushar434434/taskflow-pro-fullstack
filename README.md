# TaskFlow Pro — Full-Stack Task Manager (PostgreSQL + Redis + JWT + RBAC)

A full-stack, editorial-styled task management workspace built with **React 18**, **Node.js/Express**, **PostgreSQL 16 (Prisma ORM)**, and **Redis 7**, featuring JWT access/refresh token rotation, Role-Based Access Control (USER / ADMIN), Redis cache-aside acceleration, and dual Warm Cream & Espresso Dark themes.

## Project Structure

```text
taskflow-pro-fullstack/
├── docs/
│   ├── images/                       # Application UI screenshots
│   │   ├── auth-screen.png
│   │   ├── workspace-cream.png
│   │   └── kanban-view.png
│   └── SRS.md                        # Software Requirements Specification
├── backend/
│   ├── prisma/
│   │   └── schema.prisma             # Relational DB schema (User, List, Task, Subtask, RefreshToken)
│   ├── src/
│   │   ├── config/                   # Prisma singleton & Redis cache/blacklist helpers
│   │   ├── controllers/              # Auth, Tasks, Lists, and Admin RBAC controllers
│   │   ├── middleware/               # JWT verification, RBAC authorize(), & error handler
│   │   ├── routes/                   # Modular Express route definitions
│   │   ├── utils/                    # JWT signing/verification & SHA-256 token hashing
│   │   └── server.js                 # Express server entry point
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/                      # Fetch wrapper with automatic 401 token refresh
│   │   ├── components/               # Sidebar, TaskListView, KanbanBoard, Modals, Pomodoro
│   │   ├── constants/                # Priority palettes & configuration
│   │   ├── context/                  # AuthContext & ThemeContext (Cream / Espresso)
│   │   ├── hooks/                    # Real-time deadline notification & snooze scheduler
│   │   ├── utils/                    # Date formatting & Web Audio chimes
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── docker-compose.yml                # PostgreSQL 16 & Redis 7 infrastructure
├── package.json                      # Root workspace helper scripts
└── README.md
```

---

## Quick Start

### 1. Start PostgreSQL & Redis
```bash
npm run infra:up
```

### 2. Configure & Run Backend API
```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

### 3. Configure & Run React Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

---

## Screenshots

### Authentication & Split-Screen Editorial UI
![Sign In Screen](docs/images/auth-screen.png)

### Workspace — Warm Cream Theme
![Workspace List View](docs/images/workspace-cream.png)

### Kanban Board — Drag-and-Drop Workflow
![Kanban Board View](docs/images/kanban-view.png)
