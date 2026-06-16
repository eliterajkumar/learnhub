"use client";

import Link from "next/link";
import { BookOpen, GraduationCap, Award, TrendingUp, ArrowRight } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { StatCard } from "@/components/dashboard/stat-card";
import { CourseCard } from "@/components/course/course-card";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import type { MyCourse, Certificate } from "@/types";

export default function StudentDashboard() {
  return (
    <RoleGuard allow={["STUDENT"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error } = useApi<{ courses: MyCourse[] }>("/my-courses");
  const certs = useApi<{ certificates: Certificate[] }>("/certificates");

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const courses = data?.courses ?? [];
  const completed = courses.filter((c) => c.progress.percent === 100).length;
  const avg =
    courses.length === 0
      ? 0
      : Math.round(courses.reduce((s, c) => s + c.progress.percent, 0) / courses.length);

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Pick up where you left off" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Enrolled courses" value={courses.length} icon={BookOpen} />
        <StatCard label="Completed" value={completed} icon={GraduationCap} tone="green" />
        <StatCard label="Avg. progress" value={`${avg}%`} icon={TrendingUp} tone="amber" />
        <StatCard label="Certificates" value={certs.data?.certificates.length ?? 0} icon={Award} tone="red" />
      </div>

      <div className="mt-8 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Continue learning</h2>
        <Link href="/courses">
          <Button variant="ghost" size="sm">
            Browse all <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>

      <div className="mt-4">
        {courses.length === 0 ? (
          <EmptyState
            title="No courses yet"
            description="Browse the catalog and enroll in your first course."
            action={
              <Link href="/courses">
                <Button>Browse courses</Button>
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <CourseCard
                key={c.course._id}
                course={c.course}
                href={`/courses/${c.course._id}`}
                progress={c.progress.percent}
              />
            ))}
          </div>
        )}
      </div>

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-brand-600 to-violet-600 p-6 text-white">
        <div>
          <h3 className="text-lg font-semibold">Stuck on something?</h3>
          <p className="text-sm text-white/80">Ask the AI tutor for help, summaries, or a learning path.</p>
        </div>
        <Link href="/tutor">
          <Button variant="secondary">Open AI Tutor</Button>
        </Link>
      </Card>
    </>
  );
}
