import Link from "next/link";
import {
  GraduationCap,
  PlayCircle,
  Users,
  BarChart3,
  Award,
  Sparkles,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  { icon: PlayCircle, title: "YouTube-Powered Lessons", desc: "Embed any YouTube video as a structured lesson with notes and progress." },
  { icon: Users, title: "Four Roles, One Platform", desc: "Admin, Instructor, Student, and Manager — each with a tailored dashboard." },
  { icon: BarChart3, title: "Progress & Reports", desc: "Track completion, course analytics, and team performance in real time." },
  { icon: Award, title: "Quizzes & Certificates", desc: "Test knowledge and award certificates on course completion." },
  { icon: Sparkles, title: "AI Tutor", desc: "Claude-powered tutoring, summaries, notes, and learning paths." },
  { icon: CheckCircle2, title: "Secure by Default", desc: "JWT auth, bcrypt hashing, and role-based access control throughout." },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b bg-bg/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white">
              <GraduationCap className="h-5 w-5" />
            </div>
            <span className="text-lg font-semibold">LearnHub</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted sm:flex">
            <Link href="/about" className="hover:text-fg">About</Link>
            <Link href="/pricing" className="hover:text-fg">Pricing</Link>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login"><Button variant="ghost" size="sm">Log in</Button></Link>
            <Link href="/signup"><Button size="sm">Get started</Button></Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,var(--color-brand-100),transparent)]" />
        <div className="mx-auto max-w-4xl px-4 py-24 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border bg-surface px-3 py-1 text-xs font-medium text-brand-700 shadow-sm">
            <Sparkles className="h-3.5 w-3.5" /> Now with an AI Tutor
          </span>
          <h1 className="mt-6 text-balance text-5xl font-semibold tracking-tight sm:text-6xl">
            Learn anything with{" "}
            <span className="bg-gradient-to-r from-brand-500 to-violet-500 bg-clip-text text-transparent">
              video courses
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-lg text-muted">
            A premium, role-based learning platform. Build YouTube-powered courses, track
            progress, run quizzes, and award certificates — all in one place.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link href="/signup">
              <Button size="lg">
                Start learning <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline">I have an account</Button>
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-24">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-2xl border bg-surface p-6 transition-shadow hover:shadow-md">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-semibold">{f.title}</h3>
              <p className="mt-1.5 text-sm text-muted">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted">
        <p>© {new Date().getFullYear()} LearnHub. Built as a role-based LMS.</p>
      </footer>
    </div>
  );
}
