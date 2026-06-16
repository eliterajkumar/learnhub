"use client";

import { Users, BookOpen, GraduationCap, FileBarChart } from "lucide-react";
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

  return (
    <>
      <PageHeader title="Platform Reports" subtitle="Detailed platform analytics" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Users" value={data.users.total} icon={Users} />
        <StatCard label="Courses" value={data.courses.total} icon={BookOpen} tone="amber" />
        <StatCard label="Enrollments" value={data.enrollments} icon={GraduationCap} tone="green" />
        <StatCard label="Published rate" value={`${data.courses.total ? Math.round((data.courses.published / data.courses.total) * 100) : 0}%`} icon={FileBarChart} tone="red" />
      </div>

      <Card className="mt-6">
        <CardContent>
          <CardTitle className="mb-4">Breakdown</CardTitle>
          <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 text-sm">
            {[
              ["Students", data.users.students],
              ["Instructors", data.users.instructors],
              ["Managers", data.users.managers],
              ["Admins", data.users.admins],
              ["Published courses", data.courses.published],
              ["Draft courses", data.courses.draft],
              ["Total enrollments", data.enrollments],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border bg-bg/40 p-4">
                <dt className="text-muted">{k}</dt>
                <dd className="mt-1 text-2xl font-semibold">{v}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </>
  );
}
