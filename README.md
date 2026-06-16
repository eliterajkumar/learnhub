# LearnHub — Role-Based Learning Platform (LMS)

A local, role-based LMS for YouTube video-based courses. Four roles — **Admin,
Instructor, Student, Manager** — each with a tailored dashboard. Separate
backend (Express + MongoDB) and frontend (Next.js).

- Frontend: http://localhost:3000
- Backend API: http://localhost:5000/api
- Database: `mongodb://127.0.0.1:27017/role_based_lms`

## Tech Stack

**Backend:** Node.js, Express 5, TypeScript, Mongoose, Zod, JWT, bcrypt.
**Frontend:** Next.js (App Router), TypeScript, Tailwind CSS, lucide-react.
**AI (Phase 3):** Claude (`claude-opus-4-8`) — env-gated, optional.

## Features

- JWT auth (register / login / me), bcrypt hashing, RBAC middleware + ownership guards
- Courses → modules → lessons; YouTube URL → embedded player
- Enrollment, progress tracking, mark-as-complete
- Quizzes, certificates (on 100% completion)
- Organizations: team members + course assignment + team reports
- Admin: user management, role changes, course/category overview, platform reports
- Instructor: course builder, publish, per-course analytics
- AI tutor: ask, summarize, generate notes, personalized learning path

---

## 1. Prerequisites

- Node.js 20+ and npm
- A local MongoDB

### Install & start MongoDB (Ubuntu/Debian)

```bash
# Import key + repo (MongoDB Community 7.x)
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu jammy/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

# Start + verify
sudo systemctl start mongod
sudo systemctl status mongod
```

> **Alternative (Docker):** `docker run -d --name lms-mongo -p 27017:27017 mongo:7`

---

## 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # adjust JWT_SECRET; optionally add ANTHROPIC_API_KEY
npm run seed                # populate demo data (requires mongod running)
npm run dev                 # http://localhost:5000
```

Backend `.env`:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/role_based_lms
JWT_SECRET=change_me_super_secret
CORS_ORIGIN=http://localhost:3000
ANTHROPIC_API_KEY=          # optional — AI features disabled when empty
```

Run tests: `npm test` (uses in-memory MongoDB, no local mongod needed).

---

## 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:3000
```

---

## 4. Demo Login Credentials

After `npm run seed`, log in at http://localhost:3000/login
(the login page also has one-click demo buttons).

| Role       | Email                  | Password      |
| ---------- | ---------------------- | ------------- |
| Admin      | admin@lms.test         | `password123` |
| Instructor | instructor@lms.test    | `password123` |
| Student    | student@lms.test       | `password123` |
| Manager    | manager@lms.test       | `password123` |

Seed also creates a published sample course with modules, YouTube lessons, a
quiz, an enrollment + partial progress for the student, and a manager org with
the student as a team member.

---

## 5. Role → Landing Page

| Role       | Redirects to |
| ---------- | ------------ |
| ADMIN      | `/admin`     |
| INSTRUCTOR | `/instructor`|
| STUDENT    | `/dashboard` |
| MANAGER    | `/manager`   |

---

## 6. Enable the AI Tutor (optional)

Set `ANTHROPIC_API_KEY` in `backend/.env` and restart the backend. Without a
key, `/api/ai/*` returns 503 and the frontend AI Tutor shows a "disabled"
notice. Model used: `claude-opus-4-8`.

---

## 7. Project Structure

```
/backend    Express + TS API (controllers, models, routes, middlewares, seed)
/frontend   Next.js App Router (route groups: (auth), (dashboard))
/docs       Design spec + implementation plan (docs/superpowers/)
```

## 8. Key API Routes

```
POST /api/auth/register | login        GET /api/auth/me
GET/POST /api/courses     PATCH/DELETE /api/courses/:id   POST /api/courses/:id/publish
POST /api/courses/:courseId/modules    PATCH/DELETE /api/modules/:id
POST /api/modules/:moduleId/lessons    PATCH/DELETE /api/lessons/:id
POST /api/courses/:courseId/enroll     GET /api/my-courses
POST /api/progress/complete            GET /api/progress/:courseId
GET /api/users  PATCH /api/users/:id/role  DELETE /api/users/:id   (admin)
POST /api/courses/:courseId/quizzes    POST /api/quizzes/:id/submit
POST /api/courses/:courseId/certificate   GET /api/certificates
POST /api/organizations  /members  /assign-course   GET /organizations/me
GET /api/reports/admin | instructor | manager
POST /api/ai/tutor | summary | notes | learning-path   GET /api/ai/status
```
