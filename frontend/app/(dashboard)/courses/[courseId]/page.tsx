"use client";

import { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PlayCircle, Lock, CheckCircle2, BookOpen, Clock, Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import type { Module, Course, MyCourse } from "@/types";

export default function Page({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = use(params);
  return (
    <RoleGuard allow={["STUDENT", "MANAGER", "ADMIN", "INSTRUCTOR"]}>
      <Inner courseId={courseId} />
    </RoleGuard>
  );
}

function Inner({ courseId }: { courseId: string }) {
  const router = useRouter();
  const { data, loading, error } = useApi<{ course: Course; modules: Module[] }>(`/courses/${courseId}`);
  const mine = useApi<{ courses: MyCourse[] }>("/my-courses");
  const [enrolling, setEnrolling] = useState(false);

  if (loading) return <LoadingState />;
  if (error || !data) return <ErrorState message={error ?? "Course not found"} />;

  const { course, modules } = data;
  const enrolled = mine.data?.courses.find((c) => c.course._id === courseId);
  const progress = enrolled?.progress.percent ?? 0;
  const firstLesson = modules.find((m) => m.lessons.length)?.lessons[0];
  const totalLessons = modules.reduce((s, m) => s + m.lessons.length, 0);

  const enroll = async () => {
    setEnrolling(true);
    try {
      await api(`/courses/${courseId}/enroll`, { method: "POST" });
      await mine.refetch();
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <Card className="overflow-hidden">
          <div className="flex h-48 items-center justify-center bg-gradient-to-br from-brand-500 to-violet-600">
            {course.thumbnailUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={course.thumbnailUrl} alt={course.title} className="h-full w-full object-cover" />
            ) : (
              <PlayCircle className="h-12 w-12 text-white" />
            )}
          </div>
          <div className="p-6">
            <div className="flex items-center gap-2">
              {course.category && <Badge tone="brand">{course.category}</Badge>}
              <Badge tone={course.status === "published" ? "green" : "amber"}>{course.status}</Badge>
            </div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight">{course.title}</h1>
            <p className="mt-2 text-muted">{course.description}</p>
            <div className="mt-4 flex items-center gap-5 text-sm text-muted">
              <span className="flex items-center gap-1.5"><BookOpen className="h-4 w-4" /> {modules.length} modules</span>
              <span className="flex items-center gap-1.5"><PlayCircle className="h-4 w-4" /> {totalLessons} lessons</span>
            </div>
          </div>
        </Card>

        <h2 className="mt-6 mb-3 text-lg font-semibold">Course content</h2>
        <div className="space-y-4">
          {modules.map((m, i) => (
            <Card key={m._id} className="overflow-hidden">
              <div className="border-b bg-bg/50 px-5 py-3">
                <p className="font-medium">
                  <span className="text-muted">Module {i + 1}:</span> {m.title}
                </p>
              </div>
              <ul className="divide-y">
                {m.lessons.map((l) => {
                  const canWatch = enrolled || l.isPreview;
                  return (
                    <li key={l._id}>
                      <Link
                        href={canWatch ? `/learn/${courseId}/${l._id}` : "#"}
                        onClick={(e) => !canWatch && e.preventDefault()}
                        className={`flex items-center gap-3 px-5 py-3 text-sm ${
                          canWatch ? "hover:bg-bg" : "cursor-not-allowed opacity-60"
                        }`}
                      >
                        {canWatch ? (
                          <PlayCircle className="h-4 w-4 text-brand-500" />
                        ) : (
                          <Lock className="h-4 w-4 text-muted" />
                        )}
                        <span className="flex-1">{l.title}</span>
                        {l.isPreview && !enrolled && <Badge tone="green">Preview</Badge>}
                        {l.duration && (
                          <span className="flex items-center gap-1 text-xs text-muted">
                            <Clock className="h-3 w-3" /> {l.duration}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <Card className="sticky top-20 p-6">
          {enrolled ? (
            <>
              <div className="mb-2 flex items-center gap-2 text-success">
                <CheckCircle2 className="h-5 w-5" />
                <span className="font-medium">You&apos;re enrolled</span>
              </div>
              <ProgressBar value={progress} showLabel className="my-4" />
              {firstLesson && (
                <Button
                  className="w-full"
                  onClick={() => router.push(`/learn/${courseId}/${firstLesson._id}`)}
                >
                  {progress > 0 ? "Continue" : "Start learning"}
                </Button>
              )}
            </>
          ) : (
            <>
              <p className="mb-1 text-2xl font-semibold">Free</p>
              <p className="mb-4 text-sm text-muted">Full lifetime access</p>
              <Button className="w-full" onClick={enroll} disabled={enrolling}>
                {enrolling ? <Loader2 className="h-4 w-4 animate-spin" /> : "Enroll now"}
              </Button>
              {firstLesson?.isPreview && (
                <Button
                  variant="outline"
                  className="mt-2 w-full"
                  onClick={() => router.push(`/learn/${courseId}/${firstLesson._id}`)}
                >
                  Watch preview
                </Button>
              )}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
