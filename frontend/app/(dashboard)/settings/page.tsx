"use client";

import { ProtectedRoute } from "@/components/layout/guards";
import { PageHeader } from "@/components/layout/dashboard-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { RoleBadge } from "@/components/ui/badge";
import { useAuth } from "@/lib/auth";
import { initials } from "@/lib/utils";

export default function Page() {
  return (
    <ProtectedRoute>
      <Inner />
    </ProtectedRoute>
  );
}

function Inner() {
  const { user, logout } = useAuth();
  if (!user) return null;

  return (
    <>
      <PageHeader title="Settings" subtitle="Your account details" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-1">
          <CardContent className="flex flex-col items-center text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-brand-600 text-2xl font-semibold text-white">
              {initials(user.name)}
            </div>
            <p className="mt-3 font-semibold">{user.name}</p>
            <p className="text-sm text-muted">{user.email}</p>
            <div className="mt-3">
              <RoleBadge role={user.role} />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardContent className="space-y-4">
            <div>
              <Label>Full name</Label>
              <Input defaultValue={user.name} disabled />
            </div>
            <div>
              <Label>Email</Label>
              <Input defaultValue={user.email} disabled />
            </div>
            <div>
              <Label>Role</Label>
              <Input defaultValue={user.role} disabled />
            </div>
            <p className="text-xs text-muted">
              Profile editing is managed by your administrator in this demo.
            </p>
            <div className="border-t pt-4">
              <Button variant="danger" onClick={logout}>Log out</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
