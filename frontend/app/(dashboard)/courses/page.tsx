"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { CourseCard } from "@/components/course/course-card";
import { Input } from "@/components/ui/input";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import type { Course } from "@/types";

export default function CoursesPage() {
  return (
    <RoleGuard allow={["STUDENT", "MANAGER", "ADMIN", "INSTRUCTOR"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error } = useApi<{ courses: Course[] }>("/courses");
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("All");

  const courses = data?.courses ?? [];
  const categories = useMemo(
    () => ["All", ...Array.from(new Set(courses.map((c) => c.category).filter(Boolean) as string[]))],
    [courses]
  );
  const filtered = courses.filter(
    (c) =>
      (cat === "All" || c.category === cat) &&
      c.title.toLowerCase().includes(q.toLowerCase())
  );

  return (
    <>
      <PageHeader title="Browse Courses" subtitle="Explore published courses and enroll" />

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-56">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <Input className="pl-9" placeholder="Search courses…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className={`rounded-full border px-3 py-1.5 text-sm transition-colors ${
                cat === c ? "border-brand-300 bg-brand-50 text-brand-700" : "bg-surface text-muted hover:text-fg"
              }`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState />
      ) : error ? (
        <ErrorState message={error} />
      ) : filtered.length === 0 ? (
        <EmptyState title="No courses found" description="Try a different search or category." />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <CourseCard key={c._id} course={c} href={`/courses/${c._id}`} />
          ))}
        </div>
      )}
    </>
  );
}
