"use client";

import Link from "next/link";
import { Award, Loader2 } from "lucide-react";
import { useState } from "react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import type { MyCourse } from "@/types";

export default function Page() {
  return (
    <RoleGuard allow={["STUDENT"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error, refetch } = useApi<{ courses: MyCourse[] }>("/my-courses");
  const [busy, setBusy] = useState<string | null>(null);

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  const courses = data?.courses ?? [];

  const claim = async (courseId: string) => {
    setBusy(courseId);
    try {
      await api(`/courses/${courseId}/certificate`, { method: "POST" });
      await refetch();
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader title="My Progress" subtitle="Track completion across your courses" />
      {courses.length === 0 ? (
        <EmptyState title="Nothing in progress" description="Enroll in a course to start tracking." />
      ) : (
        <div className="space-y-3">
          {courses.map((c) => (
            <Card key={c.course._id} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link href={`/courses/${c.course._id}`} className="font-medium hover:text-brand-600">
                    {c.course.title}
                  </Link>
                  {c.progress.percent === 100 && <Badge tone="green">Completed</Badge>}
                </div>
                <p className="mt-1 text-xs text-muted">
                  {c.progress.completed} / {c.progress.total} lessons
                </p>
                <ProgressBar value={c.progress.percent} showLabel className="mt-2 max-w-md" />
              </div>
              {c.progress.percent === 100 && (
                <Button size="sm" variant="secondary" onClick={() => claim(c.course._id)} disabled={busy === c.course._id}>
                  {busy === c.course._id ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Award className="h-4 w-4" /> Get certificate</>}
                </Button>
              )}
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
