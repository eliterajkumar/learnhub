"use client";

import { FolderTree } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import type { Course } from "@/types";

export default function Page() {
  return (
    <RoleGuard allow={["ADMIN"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error } = useApi<{ courses: Course[] }>("/courses?mine=true");
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;

  const counts = new Map<string, number>();
  (data?.courses ?? []).forEach((c) => {
    const key = c.category || "Uncategorized";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  const cats = Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);

  return (
    <>
      <PageHeader title="Categories" subtitle="Course categories across the platform" />
      {cats.length === 0 ? (
        <EmptyState title="No categories" description="Categories appear as instructors tag their courses." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map(([name, count]) => (
            <Card key={name} className="flex items-center gap-3 p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <FolderTree className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{name}</p>
                <p className="text-xs text-muted">{count} course{count !== 1 ? "s" : ""}</p>
              </div>
              <Badge tone="brand">{count}</Badge>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
