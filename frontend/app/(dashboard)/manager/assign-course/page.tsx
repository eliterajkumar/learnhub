"use client";

import { useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import type { Course } from "@/types";

interface Assignment {
  _id: string;
  courseId: { _id: string; title: string };
}

export default function Page() {
  return (
    <RoleGuard allow={["MANAGER"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const courses = useApi<{ courses: Course[] }>("/courses");
  const assigned = useApi<{ courses: Assignment[] }>("/organizations/assigned-courses");
  const [busy, setBusy] = useState<string | null>(null);

  if (courses.loading || assigned.loading) return <LoadingState />;
  if (courses.error) return <ErrorState message={courses.error} />;

  const assignedIds = new Set((assigned.data?.courses ?? []).map((a) => a.courseId?._id));

  const assign = async (courseId: string) => {
    setBusy(courseId);
    try {
      await api("/organizations/assign-course", { method: "POST", body: { courseId } });
      await assigned.refetch();
    } catch (e) {
      alert(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(null);
    }
  };

  const list = courses.data?.courses ?? [];

  return (
    <>
      <PageHeader title="Assign Courses" subtitle="Give your team access to published courses" />
      {list.length === 0 ? (
        <EmptyState title="No published courses" />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((c) => {
            const done = assignedIds.has(c._id);
            return (
              <Card key={c._id} className="flex items-center justify-between gap-4 p-4">
                <div className="min-w-0">
                  <p className="truncate font-medium">{c.title}</p>
                  {c.category && <Badge tone="brand" className="mt-1">{c.category}</Badge>}
                </div>
                {done ? (
                  <Button size="sm" variant="outline" disabled><Check className="h-4 w-4 text-success" /> Assigned</Button>
                ) : (
                  <Button size="sm" onClick={() => assign(c._id)} disabled={busy === c._id}>
                    {busy === c._id ? <Loader2 className="h-4 w-4 animate-spin" /> : "Assign"}
                  </Button>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
