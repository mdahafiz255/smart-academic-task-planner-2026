# Smart Academic Task Planner

A comprehensive web-based application designed specifically for Masters students to manage academic tasks, deadlines, and research projects effectively.

## 🎯 Project Overview

**Student:** Md Abdul Hafiz  
**Programme:** MSc Information Technology  
**Student ID:** 24055140  
**Project Title:** Web-Based Smart Academic Task Planner

### Problem Statement

Masters students across various disciplines often face challenges in managing academic tasks due to complex schedules, diverse coursework, and demanding research requirements. Ineffective task organization can lead to missed deadlines, increased stress, and reduced academic performance.

### Solution

A centralized, user-friendly platform that provides:

- Task creation, editing, deletion, and **Kanban-style** status columns
- **Workload planning** against self-set weekly study capacity (estimated hours vs due dates)
- **Rule-based assessment templates** (essay, exam prep, lab report) that expand tasks into dated milestones
- **Subtasks** with checklists inside a full **task details** view
- Integrated reminder system for upcoming deadlines
- Course/category tagging, resources, and analytics dashboards

## 🚀 Features

### Core Features

| Area | Description |
|------|-------------|
| **Task management** | Create, edit, delete tasks; filter by status, priority, course, category, due date |
| **Task details modal** | Large detail view per task: description, meta, **subtasks** (add, complete/undo, delete), progress bar |
| **Workload planner** | Week view: hours stacked **by due date** vs your **weekly capacity**; daily guideline line; flags heavy days and **deadline clashes** (3+ tasks same day) |
| **Weekly capacity** | Set target study hours per week in **Settings**; drives planner comparisons |
| **Assessment templates** | On tasks with a due date: **Essay**, **Exam prep**, or **Lab report** templates add milestone subtasks with **suggested target dates** working back from the deadline |
| **Reminders** | Scheduled email reminders for tasks due today (see below) |
| **Courses & categories** | Organize tasks by module and type |
| **Resources** | Attach links/files metadata |
| **Analytics** | Dashboard-style task and productivity endpoints |

### Technical Features

- **Responsive layout** for desktop, tablet, and mobile
- **Secure auth**: JWT API + NextAuth session; bcrypt passwords
- **MySQL + Prisma** for persistence
- **Modern UI**: Next.js 14, Tailwind CSS, Radix/shadcn-style components, Recharts (planner chart)

> **Note:** Prioritization is **manual** (LOW / MEDIUM / HIGH / URGENT). The planner uses **estimated hours** and **due dates**—not ML—to surface overload.

## 🆕 API Highlights (recent)

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/planner/week?weekStart=YYYY-MM-DD` | Workload for the week (Monday of selected week, local calendar date) |
| `POST` | `/api/tasks/:id/assessment-template` | Body: `{ "template": "ESSAY" \| "EXAM_PREP" \| "LAB_REPORT", "replaceExisting"?: boolean }` |
| `POST` | `/api/tasks/:id/subtasks` | Add subtask `{ title, description? }` |
| `PATCH` | `/api/tasks/:taskId/subtasks/:subtaskId/complete` | Mark subtask done |
| `PUT` | `/api/tasks/:taskId/subtasks/:subtaskId` | Update subtask; `{ "status": "PENDING" }` to undo completion |

User profile (`PUT /api/auth/profile`) supports **`weeklyCapacityHours`** (1–168).

## 🛠 Tech Stack

### Backend

- Node.js, Express.js  
- MySQL, Prisma ORM  
- JWT, bcrypt, express-validator  
- Nodemailer / Brevo (reminders), node-cron  

### Frontend

- Next.js 14 (App Router), React 18, TypeScript  
- Tailwind CSS, TanStack Query, axios  
- NextAuth.js, Recharts  

## 📁 Project Structure

```
smart-academic-task-planner/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Including plannerController, taskController (templates, subtasks)
│   │   ├── middleware/
│   │   ├── routes/          # e.g. planner.js, tasks.js
│   │   └── utils/
│   └── prisma/              # Schema, migrations
├── frontend/
│   └── src/
│       ├── app/             # dashboard, tasks, planner, settings, auth, …
│       ├── components/      # task-detail-modal, task-dialog, navigation, …
│       ├── hooks/
│       └── lib/
└── README.md
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MySQL 8.0+
- npm

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd smart-academic-task-planner
   ```

2. **Install dependencies**

   ```bash
   npm run install:all
   ```

3. **Configure environment**

   - **Backend** (`backend/.env`): `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN`, email keys if using reminders (see `backend/env.example` / `EMAIL_SETUP.md`).
   - **Frontend** (`frontend/.env.local`): `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_API_URL` (e.g. `http://localhost:4000/api`).

4. **Database**

   ```bash
   cd backend
   npx prisma migrate deploy   # or: npm run db:migrate
   npx prisma generate
   ```

   Migrations include fields for **weekly capacity** (`users.weeklyCapacityHours`) and **subtask milestone dates** (`subtasks.suggestedDueDate`).

5. **Run**

   From repo root:

   ```bash
   npm run dev
   ```

   - Frontend: http://localhost:3000  
   - Backend API: http://localhost:4000  

### Using the new features

1. **Settings** → set **Weekly study capacity (hours)**.  
2. **Workload planner** (sidebar) → pick a week; add **estimated hours** on tasks so bars are meaningful.  
3. **Tasks** → **Details** on a card → manage subtasks; or **Edit** → apply an **assessment template** if the task has a due date.

## 📊 Database Schema (summary)

- **Users** — profile, auth, **`weeklyCapacityHours`** (default 20)  
- **Tasks** — status, priority, due date, estimated hours, course, category  
- **Subtasks** — title, status, order, optional description, **`suggestedDueDate`** (templates)  
- **Courses**, **Categories**, **Reminders**, **Resources**, **TimeLog**  

## 🔔 Reminder System

Daily email reminders (e.g. **10:00 AM** server timezone) for tasks **due today** (PENDING / IN_PROGRESS). Configure Brevo (or SMTP) in backend `.env`. See `backend/EMAIL_SETUP.md`.

Manual trigger (if exposed):

```bash
POST /api/reminders/trigger-daily
```

## 🧪 Testing

```bash
cd backend && npm run test
cd frontend && npm run test
```

## 🔒 Security

- JWT-protected API routes  
- bcrypt password hashing  
- Helmet, CORS, rate limiting  
- Prisma parameterised queries  

## 📄 License

MIT — see [LICENSE](LICENSE).

## 👨‍💻 Author

**Md Abdul Hafiz** — MSc Information Technology — Student ID: 24055140

## 🙏 Acknowledgments

- Academic task-management and self-regulated learning literature  
- Design patterns for student-facing planners  
- Open-source tools above  
