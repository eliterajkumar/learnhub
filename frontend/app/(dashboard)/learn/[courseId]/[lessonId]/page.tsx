"use client";

import { use, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Circle,
  ArrowLeft,
  ArrowRight,
  Loader2,
  PlayCircle,
} from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { YouTubePlayer } from "@/components/course/youtube-player";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { Course, Module, Lesson, Progress } from "@/types";

export default function Page({
  params,
}: {
  params: Promise<{ courseId: string; lessonId: string }>;
}) {
  const { courseId, lessonId } = use(params);
  return (
    <RoleGuard allow={["STUDENT", "MANAGER", "ADMIN", "INSTRUCTOR"]}>
      <Inner courseId={courseId} lessonId={lessonId} />
    </RoleGuard>
  );
}

function Inner({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const router = useRouter();
  const course = useApi<{ course: Course; modules: Module[] }>(`/courses/${courseId}`);
  const prog = useApi<{ progress: Progress; completedLessonIds: string[] }>(`/progress/${courseId}`);
  const [marking, setMarking] = useState(false);

  const flat: Lesson[] = useMemo(
    () => (course.data?.modules ?? []).flatMap((m) => m.lessons),
    [course.data]
  );

  if (course.loading || prog.loading) return <LoadingState label="Loading lesson…" />;
  if (course.error || !course.data) return <ErrorState message={course.error ?? "Not found"} />;

  const { modules } = course.data;
  const current = flat.find((l) => l._id === lessonId);
  if (!current) return <ErrorState message="Lesson not found" />;

  const completedIds = new Set(prog.data?.completedLessonIds ?? []);
  const done = completedIds.has(lessonId);
  const idx = flat.findIndex((l) => l._id === lessonId);
  const prev = idx > 0 ? flat[idx - 1] : null;
  const next = idx < flat.length - 1 ? flat[idx + 1] : null;

  const markComplete = async () => {
    setMarking(true);
    try {
      await api("/progress/complete", { method: "POST", body: { courseId, lessonId } });
      await prog.refetch();
      if (next) router.push(`/learn/${courseId}/${next._id}`);
    } finally {
      setMarking(false);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center justify-between gap-4">
        <Link href={`/courses/${courseId}`} className="inline-flex items-center gap-2 text-sm text-muted hover:text-fg">
          <ArrowLeft className="h-4 w-4" /> Back to course
        </Link>
        <div className="flex w-56 items-center gap-2">
          <ProgressBar value={prog.data?.progress.percent ?? 0} showLabel />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <YouTubePlayer videoId={current.youtubeVideoId} title={current.title} />

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-xl font-semibold">{current.title}</h1>
            <Button onClick={markComplete} disabled={marking} variant={done ? "outline" : "primary"}>
              {marking ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : done ? (
                <>
                  <CheckCircle2 className="h-4 w-4 text-success" /> Completed
                </>
              ) : (
                "Mark as complete"
              )}
            </Button>
          </div>

          {(current.description || current.notes) && (
            <Card className="mt-5 p-5">
              {current.description && <p className="text-sm text-muted">{current.description}</p>}
              {current.notes && (
                <div className="mt-3 rounded-xl bg-bg/60 p-4 text-sm">
                  <p className="mb-1 font-medium">Notes</p>
                  <p className="whitespace-pre-wrap text-muted">{current.notes}</p>
                </div>
              )}
            </Card>
          )}

          <div className="mt-5 flex justify-between">
            <Button
              variant="outline"
              disabled={!prev}
              onClick={() => prev && router.push(`/learn/${courseId}/${prev._id}`)}
            >
              <ArrowLeft className="h-4 w-4" /> Previous
            </Button>
            <Button
              variant="outline"
              disabled={!next}
              onClick={() => next && router.push(`/learn/${courseId}/${next._id}`)}
            >
              Next <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div>
          <Card className="sticky top-20 overflow-hidden">
            <div className="border-b px-4 py-3">
              <p className="font-medium">Course content</p>
            </div>
            <div className="max-h-[70vh] overflow-y-auto">
              {modules.map((m, i) => (
                <div key={m._id}>
                  <p className="bg-bg/50 px-4 py-2 text-xs font-medium uppercase tracking-wide text-muted">
                    {i + 1}. {m.title}
                  </p>
                  <ul>
                    {m.lessons.map((l) => {
                      const active = l._id === lessonId;
                      const isDone = completedIds.has(l._id);
                      return (
                        <li key={l._id}>
                          <Link
                            href={`/learn/${courseId}/${l._id}`}
                            className={cn(
                              "flex items-center gap-2.5 px-4 py-2.5 text-sm",
                              active ? "bg-brand-50 text-brand-700" : "hover:bg-bg"
                            )}
                          >
                            {isDone ? (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                            ) : active ? (
                              <PlayCircle className="h-4 w-4 shrink-0 text-brand-500" />
                            ) : (
                              <Circle className="h-4 w-4 shrink-0 text-gray-300" />
                            )}
                            <span className="line-clamp-2">{l.title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
