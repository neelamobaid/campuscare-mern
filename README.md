# CampusCare: Smart Campus Complaint Management System

A MERN stack web application that digitizes complaint handling at a university campus. Students submit and track complaints, and administrators manage them through an analytics dashboard.

**Course:** SEN-310 Web Engineering, Bahria University Karachi (Fall 2026), Assignment 3

## Features

**Student**
- Register, log in, and log out
- Submit complaints with a category, title, location, and description
- Track status: Pending, In Progress, Resolved, Rejected
- View complaint history, a progress timeline, and resolution details
- Give a rating and comment once a complaint is resolved

**Admin**
- Dashboard with totals, status distribution, and complaints by category
- Search and filter all complaints
- Assign complaints to admins and update their status with notes
- Manage users and roles

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React, Vite, React Router, Axios, Recharts, Lucide |
| Backend | Node.js, Express |
| Database | MongoDB Atlas, Mongoose |
| Security | bcrypt, JWT in HttpOnly cookies, Helmet, CORS, rate limiting |

## Project structure

```
campuscare-mern/
├── client/   React frontend
└── server/   Express API (config, models, controllers, routes, middleware)
```

## Running locally

**Backend**
```
cd server
npm install
copy .env.example .env     (then fill in MONGO_URI and JWT_SECRET)
npx nodemon server.js
```

**Frontend**
```
cd client
npm install
npm run dev
```

The app runs at http://localhost:5173 and proxies `/api` to http://localhost:5000.

**Creating an admin:** register a normal account, then run
`node utils/makeAdmin.js your-email@example.com` inside `server`.
Admin accounts cannot be created from the public form.

## API overview

| Method | Endpoint | Access |
|---|---|---|
| POST | /api/auth/register, /api/auth/login, /api/auth/logout | Public |
| GET | /api/auth/me | Logged in |
| POST | /api/complaints | Student |
| GET | /api/complaints/my | Student |
| GET | /api/complaints | Admin |
| GET | /api/complaints/:id | Owner or admin |
| PATCH | /api/complaints/:id/status | Admin |
| PATCH | /api/complaints/:id/assign | Admin |
| POST | /api/complaints/:id/feedback | Owner |
| GET | /api/admin/dashboard | Admin |
| GET, PATCH | /api/admin/users | Admin |

## Security

- Passwords hashed with bcrypt (12 rounds)
- JWT stored in an HttpOnly, SameSite cookie, so scripts cannot read it
- Role-based access enforced on the server for every route
- Students can only read their own complaints
- Complaint lifecycle enforced on the server: Pending, In Progress, Resolved, with rejection allowed before closing
- Input type checks against NoSQL injection, length limits, and validation
- Helmet security headers, restricted CORS, and rate limiting on login and register
- Secrets kept in environment variables and never committed