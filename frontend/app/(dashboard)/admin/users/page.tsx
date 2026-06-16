"use client";

import { useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { RoleGuard } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { DataTable, Column } from "@/components/ui/data-table";
import { Input, Select } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RoleBadge } from "@/components/ui/badge";
import { LoadingState, ErrorState } from "@/components/ui/states";
import { useApi } from "@/lib/use-api";
import { api } from "@/lib/api";
import { initials } from "@/lib/utils";
import type { Role, User } from "@/types";

export default function Page() {
  return (
    <RoleGuard allow={["ADMIN"]}>
      <Inner />
    </RoleGuard>
  );
}

function Inner() {
  const { data, loading, error, refetch } = useApi<{ users: User[] }>("/users");
  const [q, setQ] = useState("");

  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} />;
  const users = (data?.users ?? []).filter(
    (u) => u.name.toLowerCase().includes(q.toLowerCase()) || u.email.toLowerCase().includes(q.toLowerCase())
  );

  const changeRole = async (id: string, role: Role) => {
    await api(`/users/${id}/role`, { method: "PATCH", body: { role } });
    refetch();
  };
  const remove = async (id: string) => {
    if (!confirm("Delete this user?")) return;
    await api(`/users/${id}`, { method: "DELETE" });
    refetch();
  };

  const columns: Column<User>[] = [
    {
      header: "User",
      cell: (u) => (
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
            {initials(u.name)}
          </div>
          <div>
            <p className="font-medium">{u.name}</p>
            <p className="text-xs text-muted">{u.email}</p>
          </div>
        </div>
      ),
    },
    { header: "Current role", cell: (u) => <RoleBadge role={u.role} /> },
    {
      header: "Change role",
      cell: (u) => (
        <Select
          className="h-9 w-40"
          value={u.role}
          onChange={(e) => changeRole(u._id, e.target.value as Role)}
        >
          <option value="STUDENT">Student</option>
          <option value="INSTRUCTOR">Instructor</option>
          <option value="MANAGER">Manager</option>
          <option value="ADMIN">Admin</option>
        </Select>
      ),
    },
    {
      header: "",
      className: "text-right",
      cell: (u) => (
        <Button size="icon" variant="ghost" onClick={() => remove(u._id)} className="text-danger hover:bg-red-50">
          <Trash2 className="h-4 w-4" />
        </Button>
      ),
    },
  ];

  return (
    <>
      <PageHeader title="Users" subtitle={`${users.length} users`} />
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <Input className="pl-9" placeholder="Search users…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <DataTable columns={columns} rows={users} keyOf={(u) => u._id} empty="No users found" />
    </>
  );
}
