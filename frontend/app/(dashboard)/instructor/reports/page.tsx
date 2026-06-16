"use client";

import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { DataTable, Column } from "@/components/ui/data-table";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";

interface Row {
  courseId: string;
  title: string;
  status: string;
  students: number;
  avgProgress: number;
}
interface InstructorReport {
  totalCourses: number;
  totalStudents: number;
  courses: Row[];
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

  const columns: Column<Row>[] = [
    { header: "Course", cell: (r) => <span className="font-medium">{r.title}</span> },
    { header: "Status", cell: (r) => <Badge tone={r.status === "published" ? "green" : "amber"}>{r.status}</Badge> },
    { header: "Students", cell: (r) => r.students },
    {
      header: "Avg. progress",
      cell: (r) => <ProgressBar value={r.avgProgress} showLabel className="w-40" />,
    },
  ];

  return (
    <>
      <PageHeader
        title="Reports"
        subtitle={`${data.totalCourses} courses · ${data.totalStudents} students`}
      />
      <DataTable columns={columns} rows={data.courses} keyOf={(r) => r.courseId} empty="No course data yet" />
    </>
  );
}
