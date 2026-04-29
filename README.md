# Student Attendance Management System

A full-stack attendance management system with a modern SaaS-style dashboard UI.

## Tech Stack

- **Frontend:** React.js (Vite), Tailwind CSS, Redux Toolkit, Recharts, Socket.io Client
- **Backend:** Node.js, Express.js, Sequelize ORM, Socket.io
- **Database:** MySQL
- **Auth:** JWT + Refresh Tokens + Role-Based Access Control

## Quick Start

### Prerequisites
- Node.js 18+
- MySQL server running

### 1. Setup Database
Create a MySQL database:
```sql
CREATE DATABASE attendance_db;
```

### 2. Configure Backend
```bash
cd backend
cp .env .env.local   # Edit .env with your MySQL credentials
npm install
```

Edit `backend/.env`:
```
DB_USER=root
DB_PASS=your_mysql_password
```

### 3. Seed Database
```bash
cd backend
npm run seed
```
This creates demo data with these accounts:
| Role    | Email                        | Password   |
|---------|------------------------------|------------|
| Admin   | admin@attendance.com         | admin123   |
| Teacher | john@attendance.com          | teacher123 |
| Student | alice.brown@attendance.com   | student123 |

### 4. Start Backend
```bash
cd backend
npm run dev
```
Backend runs on **http://localhost:5005**

### 5. Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend runs on **http://localhost:5173**

## Features

- **Authentication:** JWT + refresh tokens, role-based access (Admin/Teacher/Student)
- **Dashboard:** Stats cards, weekly attendance chart, pie chart breakdown
- **Attendance:** Mark Present/Absent/Late per class/subject/date with duplicate prevention
- **Real-time:** Socket.io notifications when attendance is marked
- **Users:** Create/manage students and teachers (admin)
- **Classes & Subjects:** Create and assign with many-to-many relationships
- **Student View:** Personal attendance history with percentage and charts
- **Export:** Download attendance as CSV
- **Search:** Filter students by name/email
- **Responsive:** Modern UI with glassmorphism cards and emerald accent

## API Endpoints

| Method | Endpoint                     | Auth       |
|--------|------------------------------|------------|
| POST   | /api/auth/register           | Public     |
| POST   | /api/auth/login              | Public     |
| POST   | /api/auth/refresh            | Public     |
| POST   | /api/auth/logout             | Auth       |
| GET    | /api/auth/me                 | Auth       |
| GET    | /api/users                   | Admin      |
| POST   | /api/users                   | Admin      |
| DELETE | /api/users/:id               | Admin      |
| PUT    | /api/users/profile           | Auth       |
| GET    | /api/classes                 | Auth       |
| POST   | /api/classes                 | Admin      |
| DELETE | /api/classes/:id             | Admin      |
| POST   | /api/attendance/mark         | Teacher+   |
| GET    | /api/attendance/class/:id    | Teacher+   |
| GET    | /api/attendance/student/:id  | Auth       |
| GET    | /api/attendance/dashboard    | Auth       |
| GET    | /api/attendance/export       | Teacher+   |

## Project Structure

```
backend/
├── config/          # Database configuration
├── controllers/     # Route handlers
├── middleware/       # Auth & validation
├── models/          # Sequelize models & associations
├── routes/          # Express routes
├── seeders/         # Demo data seeder
├── sockets/         # Socket.io setup
└── server.js        # Entry point

frontend/
├── src/
│   ├── components/  # Sidebar, Navbar, ProtectedRoute
│   ├── layouts/     # DashboardLayout
│   ├── pages/       # All page components
│   ├── redux/       # Store, authSlice, dashboardSlice
│   ├── services/    # API client, socket client
│   ├── App.jsx      # Router config
│   └── main.jsx     # Entry point
└── index.html
```
