"use client";

import { useState } from "react";
import { Menu, LogOut, ChevronDown } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { RoleBadge } from "@/components/ui/badge";
import { initials } from "@/lib/utils";

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  if (!user) return null;

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-surface/80 px-4 backdrop-blur lg:px-6">
      <button className="lg:hidden" onClick={onMenu}>
        <Menu className="h-5 w-5" />
      </button>
      <div className="hidden lg:block">
        <p className="text-sm text-muted">
          Welcome back, <span className="font-medium text-fg">{user.name.split(" ")[0]}</span> 👋
        </p>
      </div>

      <div className="relative ml-auto">
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-bg"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-sm font-semibold text-white">
            {initials(user.name)}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium leading-tight">{user.name}</p>
            <p className="text-xs text-muted">{user.email}</p>
          </div>
          <ChevronDown className="h-4 w-4 text-muted" />
        </button>

        {open && (
          <div
            className="absolute right-0 mt-2 w-56 rounded-2xl border bg-surface p-2 shadow-lg"
            onMouseLeave={() => setOpen(false)}
          >
            <div className="px-3 py-2">
              <RoleBadge role={user.role} />
            </div>
            <div className="my-1 border-t" />
            <button
              onClick={logout}
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-danger hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
