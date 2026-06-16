"use client";

import { Award, Download } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { LoadingState, ErrorState, EmptyState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { useAuth } from "@/lib/auth";
import type { Certificate } from "@/types";

export default function Page() {
  return (
    <RoleGuard allow={["STUDENT"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error } = useApi<{ certificates: Certificate[] }>("/certificates");
  const { user } = useAuth();

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  const certs = data?.certificates ?? [];

  return (
    <>
      <PageHeader title="Certificates" subtitle="Your earned course certificates" />
      {certs.length === 0 ? (
        <EmptyState
          title="No certificates yet"
          description="Complete a course 100% to earn a certificate."
          icon={<Award className="h-6 w-6" />}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {certs.map((c) => (
            <Card key={c._id} className="overflow-hidden">
              <div className="relative flex h-40 flex-col items-center justify-center bg-gradient-to-br from-brand-600 to-violet-600 text-center text-white">
                <Award className="h-9 w-9" />
                <p className="mt-2 px-6 text-sm font-medium">Certificate of Completion</p>
              </div>
              <div className="p-5">
                <p className="font-semibold">{c.courseId.title}</p>
                <p className="mt-1 text-sm text-muted">Awarded to {user?.name}</p>
                <p className="text-xs text-muted">Issued {new Date(c.issuedAt).toLocaleDateString()}</p>
                <Button variant="outline" size="sm" className="mt-4 w-full" onClick={() => window.print()}>
                  <Download className="h-4 w-4" /> Download / Print
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
