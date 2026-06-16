"use client";

import { useState } from "react";
import Link from "next/link";
import { UsersRound, BookOpen, Building2, Loader2, ArrowRight } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";

interface Org { _id: string; name: string }
interface ManagerReport { teamSize: number; assignedCourses: number }

export default function Page() {
  return (
    <RoleGuard allow={["MANAGER"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const org = useApi<{ organization: Org | null }>("/organizations/me");
  const report = useApi<ManagerReport>("/reports/manager");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  if (org.loading) return <LoadingState />;
  if (org.error) return <ErrorState message={org.error} />;

  const create = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      await api("/organizations", { method: "POST", body: { name } });
      await org.refetch();
      await report.refetch();
    } finally {
      setBusy(false);
    }
  };

  if (!org.data?.organization) {
    return (
      <>
        <PageHeader title="Welcome, Manager" subtitle="Create your organization to get started" />
        <Card className="max-w-md">
          <CardContent className="space-y-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <Label>Organization name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Acme Corp Learning" />
            </div>
            <Button onClick={create} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create organization"}
            </Button>
          </CardContent>
        </Card>
      </>
    );
  }

  return (
    <>
      <PageHeader title={org.data.organization.name} subtitle="Manager overview" />
      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard label="Team members" value={report.data?.teamSize ?? 0} icon={UsersRound} />
        <StatCard label="Assigned courses" value={report.data?.assignedCourses ?? 0} icon={BookOpen} tone="green" />
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <Link href="/manager/team">
          <Card className="flex items-center justify-between p-5 transition-shadow hover:shadow-md">
            <div>
              <p className="font-medium">Manage team</p>
              <p className="text-sm text-muted">Add members by email</p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted" />
          </Card>
        </Link>
        <Link href="/manager/assign-course">
          <Card className="flex items-center justify-between p-5 transition-shadow hover:shadow-md">
            <div>
              <p className="font-medium">Assign courses</p>
              <p className="text-sm text-muted">Give your team access</p>
            </div>
            <ArrowRight className="h-5 w-5 text-muted" />
          </Card>
        </Link>
      </div>
    </>
  );
}
