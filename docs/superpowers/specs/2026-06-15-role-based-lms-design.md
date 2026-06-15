# Role-Based LMS — Design Spec

Date: 2026-06-15
Status: Approved (design)

## 1. Goal

Local, role-based learning platform (LMS). Users watch YouTube-video-based courses.
Four roles: Admin, Instructor, Student, Manager. Separate frontend and backend, both
run on the local machine.

## 2. Locked Decisions

| Topic | Decision |
|-------|----------|
| Scope | Everything — MVP + Phase 2 + Phase 3 (AI) |
| Build order | Parallel backend + frontend |
| Database | Local `mongod` installed via apt (developer runs sudo commands) |
| DB name / URI | `role_based_lms` / `mongodb://127.0.0.1:27017/role_based_lms` |
| Auth storage | JWT in `localStorage`, sent as `Authorization: Bearer <token>` |
| Repo layout | Sibling folders: `/backend`, `/frontend` (two npm projects) |
| Backend validation | Zod |
| AI provider | Claude `claude-opus-4-8`; env-gated by `ANTHROPIC_API_KEY` |

## 3. Ports

- Frontend: http://localhost:3000
- Backend: http://localhost:5000  (API base `http://localhost:5000/api`)
- MongoDB: mongodb://127.0.0.1:27017/role_based_lms

## 4. Tech Stack

- **Frontend**: Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, lucide-react.
- **Backend**: Node.js, Express, TypeScript, Mongoose, Zod, JWT, bcrypt.
- **DB**: local MongoDB (Community, apt).

## 5. Architecture

### 5.1 Backend
- Layered: `routes → controllers → (small service helpers) → models`.
  Controllers stay thin; shared logic (youtube id extraction, progress calc) lives in
  `utils`/helpers.
- Auth: bcrypt password hashing; JWT signed with `JWT_SECRET`; Bearer tokens.
- RBAC middleware:
  - `authenticateUser` — verifies JWT, loads user onto `req.user`.
  - `authorizeRoles(...roles)` — gate by role.
  - Ownership guards — instructor may only edit own course; student may only access
    enrolled course.
- Validation: Zod schema per request body; reject invalid with 400.
- Response envelope: success `{ success: true, data }`; error `{ success: false, error }`.
- Central `error.middleware` catches thrown errors → envelope.
- CORS restricted to `CORS_ORIGIN` (localhost:3000).
- Never return `passwordHash`.

### 5.2 Frontend
- Route groups: `(auth)` (login/signup) and `(dashboard)` (all authed pages).
- `lib/api.ts` — fetch wrapper, auto-attaches Bearer, unwraps envelope, throws on error.
- `lib/auth.ts` — React context: `login`, `logout`, `me`; token persisted to localStorage;
  fetches `/auth/me` on load.
- `ProtectedRoute` — redirects unauthenticated users to `/login`.
- `RoleGuard` — restricts a subtree to allowed roles.
- Own `/types` mirroring API DTOs (no shared package).
- UI: premium SaaS feel (Coursera / Teachable / Linear / Vercel). Clean light theme,
  sidebar + topbar, shadcn components, lucide icons, responsive, empty/loading/error states.

## 6. Auth Flow

1. User logs in → backend returns JWT.
2. Frontend stores token in localStorage.
3. Frontend fetches `/api/auth/me`.
4. Role-based redirect:
   - ADMIN → `/admin`
   - INSTRUCTOR → `/instructor`
   - STUDENT → `/dashboard`
   - MANAGER → `/manager`

## 7. Data Flow — Lesson Watch

login → JWT → localStorage → `/auth/me` → role redirect → course detail →
lesson player (left: video iframe `https://www.youtube.com/embed/VIDEO_ID`; right:
module/lesson list; top: progress bar; button: Mark as Complete →
`POST /api/progress/complete`) → progress bar recomputed from `GET /api/progress/:courseId`.

## 8. YouTube Logic

Instructor enters a YouTube URL. Backend extracts video id.
Supported inputs:
- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`

Stored: `youtubeUrl` (raw) + `youtubeVideoId` (extracted). Embedded as
`https://www.youtube.com/embed/VIDEO_ID`.

## 9. Data Models (Mongoose)

- **User**: name, email (unique), passwordHash, role (ADMIN|INSTRUCTOR|STUDENT|MANAGER),
  avatarUrl?, timestamps.
- **Course**: title, slug (unique), description, thumbnailUrl?, category?, instructorId,
  status (draft|published), timestamps.
- **Module**: courseId, title, order.
- **Lesson**: moduleId, title, youtubeUrl, youtubeVideoId, description?, notes?, duration?,
  order, isPreview.
- **Enrollment**: userId, courseId, status (active|completed), enrolledAt.
- **Progress**: userId, courseId, lessonId, completed, completedAt?.
- **Quiz**: courseId, lessonId?, title, questions[{ question, options[], correctAnswer }].
- **Certificate**: userId, courseId, certificateUrl, issuedAt.
- **Organization**: name, ownerId.
- **TeamMember**: organizationId, userId, role.
- **CourseAssignment**: organizationId, courseId, assignedBy.

## 10. API Routes

Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
Users (admin): `GET /api/users`, `GET /api/users/:id`, `PATCH /api/users/:id/role`,
`DELETE /api/users/:id`.
Courses: `GET /api/courses`, `GET /api/courses/:id`, `POST /api/courses`,
`PATCH /api/courses/:id`, `DELETE /api/courses/:id`, `POST /api/courses/:id/publish`.
Modules: `POST /api/courses/:courseId/modules`, `PATCH /api/modules/:id`,
`DELETE /api/modules/:id`.
Lessons: `POST /api/modules/:moduleId/lessons`, `PATCH /api/lessons/:id`,
`DELETE /api/lessons/:id`.
Enrollment: `POST /api/courses/:courseId/enroll`, `GET /api/my-courses`.
Progress: `POST /api/progress/complete`, `GET /api/progress/:courseId`.
Reports: `GET /api/reports/admin`, `GET /api/reports/instructor`,
`GET /api/reports/manager`.
AI (Phase 3, env-gated): `POST /api/ai/tutor`, `POST /api/ai/summary`,
`POST /api/ai/notes`, `POST /api/ai/learning-path`.

## 11. RBAC Rules

- **Admin only**: user management, role update, delete any course, platform reports,
  categories.
- **Instructor**: create course; edit/delete own course; add modules/lessons to own
  course; view own course reports.
- **Student**: view enrolled courses; watch lessons; mark lesson complete; take quiz;
  download certificate.
- **Manager**: manage own organization team; assign courses to team; view team reports.

## 12. AI (Phase 3)

- Endpoints `/api/ai/*` backed by Claude `claude-opus-4-8`.
- Features: AI tutor chat, auto video summary, notes generation, personalized learning
  path.
- Env gate: if `ANTHROPIC_API_KEY` unset → endpoints return 503 `{ success:false,
  error:"AI disabled" }`; frontend shows a disabled state.
- `claude-api` skill MUST be read before writing AI code.

## 13. Frontend Pages

Public: `/`, `/login`, `/signup`, `/about`, `/pricing`.
Student: `/dashboard`, `/courses`, `/courses/[courseId]`,
`/learn/[courseId]/[lessonId]`, `/progress`, `/certificates`, `/settings`.
Admin: `/admin`, `/admin/users`, `/admin/courses`, `/admin/reports`,
`/admin/categories`.
Instructor: `/instructor`, `/instructor/courses`, `/instructor/courses/create`,
`/instructor/courses/[courseId]/edit`, `/instructor/reports`.
Manager: `/manager`, `/manager/team`, `/manager/assign-course`, `/manager/reports`.

## 14. Key Frontend Components

DashboardLayout, Sidebar, Topbar, ProtectedRoute, RoleGuard, CourseCard,
CourseProgressBar, LessonSidebar, YouTubePlayer, RoleBadge, StatCard, DataTable,
EmptyState, LoadingState, ErrorState.

## 15. Environment Files

Backend `.env`:
```
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/role_based_lms
JWT_SECRET=your_super_secret_key
CORS_ORIGIN=http://localhost:3000
ANTHROPIC_API_KEY=        # optional; AI features disabled if empty
```

Frontend `.env.local`:
```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

## 16. Seed Data

4 role users (admin/instructor/student/manager), sample course(s), modules, sample
YouTube lessons, sample enrollment, sample progress. Test login credentials documented
in README.

## 17. Build Decomposition

Parallel backend + frontend, 9 chunks. writing-plans will sequence (BE-core + FE-core
first; others depend on them).

1. **BE-core** — scaffold, db config, env, User model, auth (register/login/me), JWT
   util, RBAC middleware, error middleware, Zod setup.
2. **BE-courses** — Course/Module/Lesson/Enrollment/Progress models + CRUD + youtube
   extract + enroll + progress + publish + ownership guards.
3. **BE-phase2** — Quiz, Certificate, Organization, TeamMember, CourseAssignment +
   reports (admin/instructor/manager).
4. **BE-ai** — Claude-backed `/api/ai/*`, env-gated.
5. **BE-seed** — 4 role users + sample course/modules/youtube lessons/enrollment/progress.
6. **FE-core** — Next scaffold, tailwind/shadcn/lucide, api.ts, auth context, layouts
   (DashboardLayout/Sidebar/Topbar), ProtectedRoute/RoleGuard, login/signup, role
   redirect, public pages.
7. **FE-dashboards+learn** — 4 role dashboards, course list/detail, lesson player,
   progress, certificates, settings + shared UI components.
8. **FE-phase2/3** — quiz UI, reports tables, manager team/assign, admin users/categories,
   instructor course create/edit, AI tutor panel.
9. **README + run docs** — seed login creds, apt mongod install/start steps, run
   instructions for both projects.

## 18. Verification

- Per backend chunk: route smoke test (curl) against running server.
- Per frontend chunk: `next build` + run, hit pages.
- Final: both servers up, login each of 4 roles, watch a lesson, mark complete, progress
  updates.

## 19. Out of Scope / Notes

- No payment processing despite `/pricing` page (marketing page only).
- No video hosting — YouTube embeds only.
- Docker not used (mongod runs as apt system service).
