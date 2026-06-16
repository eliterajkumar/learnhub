"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GraduationCap, Loader2 } from "lucide-react";
import { useAuth, ROLE_HOME } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";

const DEMO = [
  { role: "Admin", email: "admin@lms.test" },
  { role: "Instructor", email: "instructor@lms.test" },
  { role: "Student", email: "student@lms.test" },
  { role: "Manager", email: "manager@lms.test" },
];

export default function LoginPage() {
  const { login, user, loading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(ROLE_HOME[user.role]);
  }, [loading, user, router]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const u = await login(email, password);
      router.replace(ROLE_HOME[u.role]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
      setBusy(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue learning">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        </div>
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </div>
        {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-danger">{error}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Log in"}
        </Button>
      </form>

      <div className="mt-6 rounded-xl border bg-bg/60 p-3">
        <p className="mb-2 text-xs font-medium text-muted">Demo accounts (password: password123)</p>
        <div className="grid grid-cols-2 gap-1.5">
          {DEMO.map((d) => (
            <button
              key={d.email}
              onClick={() => { setEmail(d.email); setPassword("password123"); }}
              className="rounded-lg border bg-surface px-2 py-1.5 text-left text-xs hover:border-brand-300"
            >
              <span className="block font-medium">{d.role}</span>
              <span className="text-muted">{d.email}</span>
            </button>
          ))}
        </div>
      </div>

      <p className="mt-6 text-center text-sm text-muted">
        No account? <Link href="/signup" className="font-medium text-brand-600 hover:underline">Sign up</Link>
      </p>
    </AuthShell>
  );
}

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-gradient-to-br from-brand-600 to-violet-600 p-12 text-white lg:flex">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
            <GraduationCap className="h-5 w-5" />
          </div>
          <span className="text-lg font-semibold">LearnHub</span>
        </Link>
        <div>
          <h2 className="text-4xl font-semibold leading-tight">
            Premium learning,<br />role by role.
          </h2>
          <p className="mt-4 max-w-sm text-white/80">
            YouTube-powered courses, progress tracking, quizzes, certificates, and an
            AI tutor — for students, instructors, managers, and admins.
          </p>
        </div>
        <p className="text-sm text-white/60">© {new Date().getFullYear()} LearnHub</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm animate-fade-in">
          <div className="mb-8 lg:hidden">
            <Link href="/" className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-white">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-lg font-semibold">LearnHub</span>
            </Link>
          </div>
          <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
