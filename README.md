# Employee Management System (EMS)

A simple Full-stack portfolio project demonstrating basic use of:

- React + TypeScript frontend
- Node.js + Express backend API design
- JWT authentication + Role-Based Access Control
- MongoDB + Mongoose
- Simple, production-like structure (no heavy frameworks)

## Tech Stack

- Frontend: React (Vite), TypeScript, React Router, Fetch API
- Backend: Node.js, Express, TypeScript, JWT, bcrypt
- DB: MongoDB (Mongoose)

## Setup

### 1) Prerequisites

- Node.js 18+
- MongoDB running locally OR a MongoDB Atlas connection string

### 2) Configure environment

Create `server/.env`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/ems
JWT_SECRET=change_me
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
```

### 3) Install dependencies

```
npm install
```

### 4) Seed the database

```
npm run seed
```

### 5) Run the app

```
npm run dev
```

- API: `http://localhost:4001`
- Web: `http://localhost:5173`

## Demo Credentials

- Admin
  - Email: `admin@ems.dev`
  - Password: `Password123!`

- HR
  - Email: `hr@ems.dev`
  - Password: `Password123!`

- Employee
  - Email: `employee1@ems.dev`
  - Password: `Password123!`

## Role Permissions

- Admin
  - Create, edit, delete employees
  - View all data
  - Manage roles

- HR
  - View all employees
  - Edit employee details
  - Manage leave requests

- Employee
  - View their own profile
  - Submit leave requests
  - View own leave status and salary slips
