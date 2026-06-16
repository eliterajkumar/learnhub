"use client";

import { Users, BookOpen, GraduationCap, CheckCircle2 } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";

interface AdminReport {
  users: { total: number; admins: number; instructors: number; students: number; managers: number };
  courses: { total: number; published: number; draft: number };
  enrollments: number;
}

export default function Page() {
  return (
    <RoleGuard allow={["ADMIN"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error } = useApi<AdminReport>("/reports/admin");
  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? "Failed"} />;

  const roleRows = [
    { label: "Students", value: data.users.students },
    { label: "Instructors", value: data.users.instructors },
    { label: "Managers", value: data.users.managers },
    { label: "Admins", value: data.users.admins },
  ];

  return (
    <>
      <PageHeader title="Admin Overview" subtitle="Platform-wide metrics" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total users" value={data.users.total} icon={Users} />
        <StatCard label="Courses" value={data.courses.total} icon={BookOpen} tone="amber" />
        <StatCard label="Published" value={data.courses.published} icon={CheckCircle2} tone="green" />
        <StatCard label="Enrollments" value={data.enrollments} icon={GraduationCap} tone="red" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardContent>
            <CardTitle className="mb-4">Users by role</CardTitle>
            <div className="space-y-3">
              {roleRows.map((r) => {
                const pct = data.users.total ? (r.value / data.users.total) * 100 : 0;
                return (
                  <div key={r.label}>
                    <div className="mb-1 flex justify-between text-sm">
                      <span>{r.label}</span>
                      <span className="text-muted">{r.value}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full rounded-full bg-brand-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <CardTitle className="mb-4">Course status</CardTitle>
            <div className="flex items-center gap-6">
              <Donut published={data.courses.published} draft={data.courses.draft} />
              <div className="space-y-2 text-sm">
                <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-green-500" /> Published — {data.courses.published}</p>
                <p className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-amber-400" /> Draft — {data.courses.draft}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}

function Donut({ published, draft }: { published: number; draft: number }) {
  const total = published + draft || 1;
  const pct = (published / total) * 100;
  return (
    <div
      className="h-28 w-28 rounded-full"
      style={{ background: `conic-gradient(var(--color-success) ${pct}%, var(--color-warning) ${pct}% 100%)` }}
    >
      <div className="flex h-full w-full items-center justify-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-surface text-sm font-semibold">
          {Math.round(pct)}%
        </div>
      </div>
    </div>
  );
}
