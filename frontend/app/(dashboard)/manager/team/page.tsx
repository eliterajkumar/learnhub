"use client";

import { useState } from "react";
import { UserPlus, Loader2 } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, Column } from "@/components/ui/data-table";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RoleBadge } from "@/components/ui/badge";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import { initials } from "@/lib/utils";
import type { User } from "@/types";

interface TeamMember {
  _id: string;
  userId: User;
}
interface OrgResp {
  organization: { _id: string; name: string } | null;
  team: TeamMember[];
}

export default function Page() {
  return (
    <RoleGuard allow={["MANAGER"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error, refetch } = useApi<OrgResp>("/organizations/me");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  if (!data?.organization) return <ErrorState message="Create an organization first (Overview)." />;

  const add = async () => {
    if (!email.trim()) return;
    setBusy(true);
    setErr("");
    try {
      await api("/organizations/members", { method: "POST", body: { email } });
      setEmail("");
      refetch();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    } finally {
      setBusy(false);
    }
  };

  const columns: Column<TeamMember>[] = [
    {
      header: "Member",
      cell: (m) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
            {initials(m.userId.name)}
          </div>
          <div>
            <p className="font-medium">{m.userId.name}</p>
            <p className="text-xs text-muted">{m.userId.email}</p>
          </div>
        </div>
      ),
    },
    { header: "Role", cell: (m) => <RoleBadge role={m.userId.role} /> },
  ];

  return (
    <>
      <PageHeader title="Team" subtitle={`${data.team.length} members in ${data.organization.name}`} />
      <Card className="mb-5 max-w-xl">
        <CardContent>
          <Label>Add member by email</Label>
          <div className="flex gap-2">
            <Input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="member@example.com" onKeyDown={(e) => e.key === "Enter" && add()} />
            <Button onClick={add} disabled={busy}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <><UserPlus className="h-4 w-4" /> Add</>}
            </Button>
          </div>
          {err && <p className="mt-2 text-sm text-danger">{err}</p>}
          <p className="mt-2 text-xs text-muted">The user must already have a LearnHub account.</p>
        </CardContent>
      </Card>
      <DataTable columns={columns} rows={data.team} keyOf={(m) => m._id} empty="No team members yet" />
    </>
  );
}
