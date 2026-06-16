import { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";
import type { Role } from "@/types";

type Tone = "brand" | "green" | "amber" | "gray" | "red";

const tones: Record<Tone, string> = {
  brand: "bg-brand-50 text-brand-700",
  green: "bg-green-50 text-green-700",
  amber: "bg-amber-50 text-amber-700",
  gray: "bg-gray-100 text-gray-600",
  red: "bg-red-50 text-red-700",
};

export function Badge({
  tone = "gray",
  className,
  ...props
}: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        tones[tone],
        className
      )}
      {...props}
    />
  );
}

const roleTone: Record<Role, Tone> = {
  ADMIN: "red",
  INSTRUCTOR: "brand",
  STUDENT: "green",
  MANAGER: "amber",
};

export function RoleBadge({ role }: { role: Role }) {
  return <Badge tone={roleTone[role]}>{role.charAt(0) + role.slice(1).toLowerCase()}</Badge>;
}
