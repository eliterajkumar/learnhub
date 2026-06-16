"use client";

import Link from "next/link";
import { PlusCircle, Pencil, Trash2, ExternalLink } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { DataTable, Column } from "@/components/ui/data-table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import type { Course } from "@/types";

export default function Page() {
  return (
    <RoleGuard allow={["INSTRUCTOR"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error, refetch } = useApi<{ courses: Course[] }>("/courses?mine=true");
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  const courses = data?.courses ?? [];

  const remove = async (id: string) => {
    if (!confirm("Delete this course?")) return;
    await api(`/courses/${id}`, { method: "DELETE" });
    refetch();
  };

  const columns: Column<Course>[] = [
    { header: "Title", cell: (c) => <span className="font-medium">{c.title}</span> },
    { header: "Category", cell: (c) => c.category ?? "—" },
    { header: "Status", cell: (c) => <Badge tone={c.status === "published" ? "green" : "amber"}>{c.status}</Badge> },
    {
      header: "",
      className: "text-right",
      cell: (c) => (
        <div className="flex justify-end gap-1">
          <Link href={`/courses/${c._id}`}><Button size="icon" variant="ghost"><ExternalLink className="h-4 w-4" /></Button></Link>
          <Link href={`/instructor/courses/${c._id}/edit`}><Button size="icon" variant="ghost"><Pencil className="h-4 w-4" /></Button></Link>
          <Button size="icon" variant="ghost" onClick={() => remove(c._id)} className="text-danger hover:bg-red-50"><Trash2 className="h-4 w-4" /></Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="My Courses"
        subtitle={`${courses.length} courses`}
        action={<Link href="/instructor/courses/create"><Button><PlusCircle className="h-4 w-4" /> New course</Button></Link>}
      />
      <DataTable columns={columns} rows={courses} keyOf={(c) => c._id} empty="No courses yet" />
    </>
  );
}
