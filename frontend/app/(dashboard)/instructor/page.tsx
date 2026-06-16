"use client";

import Link from "next/link";
import { BookOpen, Users, BarChart3, PlusCircle, ArrowRight } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";

interface InstructorReport {
  totalCourses: number;
  totalStudents: number;
  courses: { courseId: string; title: string; status: string; students: number; avgProgress: number }[];
}

export default function Page() {
  return (
    <RoleGuard allow={["INSTRUCTOR"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error } = useApi<InstructorReport>("/reports/instructor");
  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? "Failed"} />;

  const avg =
    data.courses.length === 0
      ? 0
      : Math.round(data.courses.reduce((s, c) => s + c.avgProgress, 0) / data.courses.length);

  return (
    <>
      <PageHeader
        title="Instructor Overview"
        subtitle="Your teaching at a glance"
        action={
          <Link href="/instructor/courses/create">
            <Button><PlusCircle className="h-4 w-4" /> New course</Button>
          </Link>
        }
      />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Your courses" value={data.totalCourses} icon={BookOpen} />
        <StatCard label="Total students" value={data.totalStudents} icon={Users} tone="green" />
        <StatCard label="Avg. progress" value={`${avg}%`} icon={BarChart3} tone="amber" />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Your courses</h2>
        <Link href="/instructor/courses">
          <Button variant="ghost" size="sm">Manage all <ArrowRight className="h-4 w-4" /></Button>
        </Link>
      </div>

      <div className="mt-4 space-y-3">
        {data.courses.length === 0 ? (
          <EmptyState
            title="No courses yet"
            description="Create your first course to start teaching."
            action={<Link href="/instructor/courses/create"><Button>Create course</Button></Link>}
          />
        ) : (
          data.courses.map((c) => (
            <Card key={c.courseId} className="flex flex-wrap items-center gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Link href={`/instructor/courses/${c.courseId}/edit`} className="font-medium hover:text-brand-600">
                    {c.title}
                  </Link>
                  <Badge tone={c.status === "published" ? "green" : "amber"}>{c.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted">{c.students} students</p>
                <ProgressBar value={c.avgProgress} showLabel className="mt-2 max-w-md" />
              </div>
              <Link href={`/instructor/courses/${c.courseId}/edit`}>
                <Button variant="outline" size="sm">Edit</Button>
              </Link>
            </Card>
          ))
        )}
      </div>
    </>
  );
}
