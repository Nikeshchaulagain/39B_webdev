# CVMS Backend

Community Volunteer Management System API (Node.js, Express 5, PostgreSQL).

## Setup

1. Install Node.js 20+ and PostgreSQL.
2. Open this `Backend` folder in VS Code and open a terminal.
3. `npm install`
4. Edit `.env`: set `DB_PASSWORD` and a long random `JWT_SECRET`. (If `.env` is missing, copy `.env.example`.)
5. `npm run create-admin -- "Admin User" admin@cvms.org YourPassword123`
6. `npm run dev` and open http://localhost:8000/api/health

The database and tables are created automatically.

## API

Login sets an httpOnly cookie. From React use `fetch(url, { credentials: "include" })`.

| Method | Route | Who | Body / query |
|---|---|---|---|
| POST | /api/auth/register | public | fullName, email, password, phone, address |
| POST | /api/auth/login | public | email, password, rememberMe |
| POST | /api/auth/logout | public | |
| GET | /api/auth/me | logged in | |
| POST | /api/auth/forgot-password | public | email (link prints in terminal) |
| POST | /api/auth/reset-password | public | token, password |
| GET | /api/activities | public | ?search &category &status |
| GET | /api/activities/map | public | |
| GET | /api/activities/:id | public | |
| POST | /api/activities | admin | title, category, activity_date, start_time, end_time, location_name, capacity, description, address, latitude, longitude |
| PUT, DELETE | /api/activities/:id | admin | any activity field, status |
| POST | /api/registrations | volunteer | activityId |
| GET | /api/registrations/me | volunteer | |
| PATCH | /api/registrations/:id/cancel | volunteer | |
| GET | /api/registrations | admin | ?status &activityId |
| PATCH | /api/registrations/:id/status | admin | status: approved or rejected |
| GET | /api/qr/me | volunteer | returns QR image |
| POST | /api/qr/me/regenerate | volunteer | |
| POST | /api/attendance/scan | admin | qrValue, activityId |
| POST | /api/attendance/manual | admin | registrationId, status: present or absent |
| PATCH | /api/attendance/:id/checkout | admin | |
| GET | /api/attendance | admin | ?activityId |
| GET | /api/announcements | logged in | |
| POST | /api/announcements | admin | title, content, status |
| PUT, DELETE | /api/announcements/:id | admin | |
| PUT | /api/volunteers/me | logged in | firstName, lastName, phone, address |
| GET | /api/volunteers | admin | ?search &location |
| GET, DELETE | /api/volunteers/:id | admin | |
| GET | /api/dashboard/admin | admin | |
| GET | /api/dashboard/volunteer | volunteer | |
| GET | /api/reports/activities | admin | |
| GET | /api/reports/participation | admin | last 7 days |
