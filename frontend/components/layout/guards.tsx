"use client";

import { useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth, ROLE_HOME } from "@/lib/auth";
import { LoadingState } from "@/components/ui/states";
import type { Role } from "@/types";

/** Redirects unauthenticated users to /login. */
export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace("/login");
  }, [loading, user, router]);

  if (loading) return <LoadingState label="Authenticating…" />;
  if (!user) return null;
  return <>{children}</>;
}

/** Restricts a subtree to allowed roles; bounces others to their home. */
export function RoleGuard({ allow, children }: { allow: Role[]; children: ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user && !allow.includes(user.role)) {
      router.replace(ROLE_HOME[user.role]);
    }
  }, [loading, user, allow, router]);

  if (loading) return <LoadingState />;
  if (!user || !allow.includes(user.role)) return null;
  return <>{children}</>;
}
