"use client";

import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { initials } from "@/lib/utils";

interface MemberRow {
  user: { name: string; email: string };
  courses: { courseId: string; title: string; percent: number }[];
}
interface ManagerReport {
  teamSize: number;
  assignedCourses: number;
  members: MemberRow[];
}

export default function Page() {
  return (
    <RoleGuard allow={["MANAGER"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error } = useApi<ManagerReport>("/reports/manager");
  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? "Failed"} />;

  return (
    <>
      <PageHeader
        title="Team Reports"
        subtitle={`${data.teamSize} members · ${data.assignedCourses} assigned courses`}
      />
      {data.members.length === 0 ? (
        <EmptyState title="No team members" description="Add members and assign courses to see progress." />
      ) : (
        <div className="space-y-4">
          {data.members.map((m) => (
            <Card key={m.user.email}>
              <CardContent>
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
                    {initials(m.user.name)}
                  </div>
                  <div>
                    <p className="font-medium">{m.user.name}</p>
                    <p className="text-xs text-muted">{m.user.email}</p>
                  </div>
                </div>
                {m.courses.length === 0 ? (
                  <p className="text-sm text-muted">No assigned courses.</p>
                ) : (
                  <div className="space-y-2">
                    {m.courses.map((c) => (
                      <div key={c.courseId} className="flex items-center gap-3">
                        <span className="w-48 truncate text-sm">{c.title}</span>
                        <ProgressBar value={c.percent} showLabel className="flex-1" />
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
