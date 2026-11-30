# HabitHub — Habit Tracker with Streaks (MERN Stack)

HabitHub is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application for building consistency, tracking daily and weekly habits, preventing duplicate check-ins, computing current and longest streaks, viewing MongoDB-aggregated weekly and monthly reports, and monitoring platform activity via a role-based Admin Dashboard.

---

## Tech Stack

### Backend
- **Node.js** & **Express.js** (REST API architecture)
- **MongoDB** & **Mongoose** (Schemas, unique compound indexes, Aggregation Pipelines)
- **dotenv** (Environment configuration)
- **bcrypt** (Password hashing)
- **jsonwebtoken** (JWT access tokens & rotating refresh-token flow)

### Frontend
- **React.js (Vite)**
- **React Router DOM** (Protected & Admin route guards)
- **Fetch API** (Zero external HTTP clients; automatic 401 refresh retry)
- **Context API** (`AuthContext` & `ToastContext`)
- **CSS3** (Custom responsive dashboard design, progress bars, charts, calendar grid)

---

## Folder Structure

```text
HabitHub/
├── backend/
│   ├── config/          # MongoDB connection setup (db.js)
│   ├── controllers/     # Auth, Habit, CheckIn, Report, Admin controllers
│   ├── middleware/      # JWT auth, Admin guard, validation, error handler
│   ├── models/          # User, Habit, CheckIn Mongoose models & indexes
│   ├── routes/          # Express route definitions
│   ├── utils/           # Date helpers, streak engine, JWT helpers, admin seed
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── assets/      # Brand SVG logo
│   │   ├── components/  # Reusable UI cards, forms, sidebar, calendar, modals
│   │   ├── context/     # AuthContext & ToastContext
│   │   ├── hooks/       # useAuth & useFetch hooks
│   │   ├── pages/       # All 12 pages (Landing, Auth, Dashboard, Habits, Reports, Profile, Admin, 404)
│   │   ├── services/    # Fetch API client & domain service modules
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
└── README.md
```

---

## Key Features

1. **Authentication & Authorization**
   - User registration & login with bcrypt password hashing.
   - Short-lived JWT access tokens + rotating refresh tokens stored as SHA-256 hashes in MongoDB and delivered via `httpOnly` cookie (with session persistence across page refreshes).
   - Role-based access control (`user` and `admin`).
2. **Habit Management (CRUD)**
   - Create, view, search, filter, edit, and delete daily or weekly habits with target and start date.
3. **Daily Check-In System**
   - One-click daily check-in and undo.
   - Duplicate prevention enforced both in controller logic and via MongoDB unique compound index `{ userId: 1, habitId: 1, date: 1 }`.
4. **Timezone-Safe Streak Engine**
   - Canonical `YYYY-MM-DD` calendar dates prevent UTC midnight shift issues.
   - Computes `currentStreak`, `longestStreak`, and `totalCompletions` for daily and weekly habits, automatically resetting `currentStreak` when a day/week is missed.
5. **Weekly & Monthly Reports**
   - Computed with MongoDB Aggregation Pipelines (`$match`, `$facet`, `$group`, `$lookup`) returning completion percentages, daily summaries, missed counts, and best-performing habit.
6. **Admin Dashboard**
   - Platform statistics (total users, habits, check-ins, active users), 7-day trend chart, searchable user list with habit/check-in counts, and live platform activity feed.

---

## Local Setup & Installation

### Prerequisites
- **Node.js** v18+ (tested on v25.x)
- **MongoDB** running locally (e.g., `mongodb://127.0.0.1:27017`) or MongoDB Atlas connection URI

### 1. Configure & Start the Backend
```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env` if needed (`MONGO_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`).

Optional: Seed the default Admin account (`admin@habithub.dev` / `Admin@123`):
```bash
npm run seed
```

Start the backend API server:
```bash
npm run dev
# Server runs at http://localhost:5000
```

### 2. Start the Frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:5173 (with /api proxied to http://localhost:5000)
```

### 3. Production Build Check
```bash
cd frontend
npm run build
```

---

## API Endpoints Summary

| Module | Method & Path | Description |
| :--- | :--- | :--- |
| Auth | `POST /api/auth/register` | Register new user (`user` role) |
| Auth | `POST /api/auth/login` | Authenticate user & issue tokens |
| Auth | `POST /api/auth/refresh` | Rotate refresh token & issue new access token |
| Auth | `POST /api/auth/logout` | Revoke refresh token & clear cookie |
| Auth | `GET /api/auth/me` | Get authenticated user profile & summary stats |
| Auth | `PUT /api/auth/profile` | Update name or change password |
| Habits | `POST /api/habits` | Create a new habit |
| Habits | `GET /api/habits` | List user habits with calculated streaks |
| Habits | `GET /api/habits/:id` | Get habit details, streaks, and check-ins |
| Habits | `PUT /api/habits/:id` | Update habit details |
| Habits | `DELETE /api/habits/:id` | Delete habit and its check-ins |
| Check-Ins | `POST /api/checkins` | Record daily check-in (duplicate-protected) |
| Check-Ins | `GET /api/checkins` | List check-ins (supports date range filters) |
| Check-Ins | `GET /api/checkins/:habitId` | Get check-in history & streaks for a habit |
| Check-Ins | `DELETE /api/checkins/:id` | Remove a check-in and recalculate streaks |
| Reports | `GET /api/reports/weekly` | Weekly completion report (MongoDB Aggregation) |
| Reports | `GET /api/reports/monthly` | Monthly completion report (MongoDB Aggregation) |
| Admin | `GET /api/admin/stats` | Platform-wide statistics & 7-day trend |
| Admin | `GET /api/admin/users` | Registered users with habit & check-in counts |
| Admin | `GET /api/admin/activity` | Recent registrations, habits & check-ins |
