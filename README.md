# Employee Management System (EMS)

**Live demo:** [sam-stokes.github.io/employee-management-system](https://sam-stokes.github.io/employee-management-system/)

A full-stack portfolio project: employee records, leave requests/approvals, an audit log, and a dashboard, behind JWT auth with role-based access control. Hosted as a public demo where every visitor gets their own isolated, auto-expiring copy of the data — see [Per-Visitor Sessions](#per-visitor-sessions) below.

## Tech Stack

- Frontend: React (Vite), TypeScript, React Router, Fetch API
- Backend: Node.js, Express, TypeScript, JWT, bcrypt
- DB: MongoDB (Mongoose), with TTL-indexed per-session data isolation
- Tests: Vitest + Supertest, in-memory MongoDB (`mongodb-memory-server`)
- CI/CD: GitHub Actions (test + build on every push, auto-deploy client to GitHub Pages)

## Setup

### 1) Prerequisites

- Node.js 18+
- MongoDB running locally OR a MongoDB Atlas connection string

### 2) Configure environment

Create `server/.env`:

```
MONGODB_URI=mongodb://127.0.0.1:27017/ems
JWT_SECRET=change_me
PORT=4001
CLIENT_ORIGIN=http://localhost:5173
SESSION_COOKIE_NAME=ems_session
SESSION_TTL_HOURS=4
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

## Testing

Server integration tests (Vitest + Supertest, against an in-memory MongoDB — no running Mongo instance needed):

```
npm test --workspace server
```

Covers session isolation (the highest-risk area: two visitors never see or mutate each other's data, cross-session tokens are rejected), role-based access control, employee CRUD, and the leave request/approval flow. Runs in CI on every push and pull request (`.github/workflows/ci.yml`).

## Deploying (free tier)

- **Client → GitHub Pages.** Push to `main` and `.github/workflows/deploy-client.yml` builds and publishes `client/` automatically. Requires, once: enable Pages with source "GitHub Actions" in repo Settings → Pages, and set a repo variable `VITE_API_URL` (Settings → Secrets and variables → Actions → Variables) pointing at your deployed API.
- **API → Render.** `render.yaml` at the repo root is a Render Blueprint — "New +" → "Blueprint" in the Render dashboard, point it at this repo, and set the `MONGODB_URI`, `JWT_SECRET`, `REFRESH_JWT_SECRET`, and `CLIENT_ORIGIN` (your GitHub Pages URL) env vars when prompted.
- **Database → MongoDB Atlas.** Free M0 cluster, add a database user, allow network access from anywhere (`0.0.0.0/0`, Render's IPs aren't static on the free tier), and use the resulting connection string as `MONGODB_URI`.
- **Keeping the API warm.** Render's free tier sleeps a service after 15 min idle (30-50s cold start on the next request) — bad for a portfolio link. `.github/workflows/keep-alive.yml` pings `${VITE_API_URL}/health` every 10 minutes via a scheduled Action (free — public repos get unlimited Actions minutes), so it never idles long enough to sleep. This keeps the service running ~24/7, which sits just under Render's 750 free instance-hours/month for a single service — don't add more always-on services on the same account without checking the math.

## Per-Visitor Sessions

Every browser gets its own isolated, auto-seeded copy of the demo data on first request, tracked via an `ems_session` cookie. Data is never shared between visitors, and each session self-expires (MongoDB TTL, default 4h idle) and reseeds transparently on the next visit — no reset button, no cron job.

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
