import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Link href="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
        <ArrowLeft className="h-4 w-4" /> Back home
      </Link>
      <h1 className="text-4xl font-semibold tracking-tight">About LearnHub</h1>
      <p className="mt-4 text-lg text-muted">
        LearnHub is a role-based learning platform for delivering YouTube video-based courses.
        It is designed for four distinct roles — students, instructors, managers, and admins —
        each with a dedicated dashboard and permissions.
      </p>
      <div className="prose mt-8 space-y-4 text-muted">
        <p>
          Instructors build courses out of modules and lessons, attaching any YouTube video as
          a lesson. Students enroll, watch, mark lessons complete, take quizzes, and earn
          certificates. Managers assemble teams and assign courses, then track team progress.
          Admins oversee users, courses, categories, and platform-wide reports.
        </p>
        <p>
          Under the hood: Next.js + TypeScript on the frontend, Express + MongoDB on the
          backend, JWT authentication, bcrypt password hashing, and strict role-based access
          control. An optional AI tutor is powered by Claude.
        </p>
      </div>
    </div>
  );
}
