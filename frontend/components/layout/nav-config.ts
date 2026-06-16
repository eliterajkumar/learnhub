import {
  LayoutDashboard,
  BookOpen,
  GraduationCap,
  Award,
  Settings,
  Users,
  BarChart3,
  FolderTree,
  PlusCircle,
  UsersRound,
  ClipboardList,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { Role } from "@/types";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV: Record<Role, NavItem[]> = {
  STUDENT: [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Browse Courses", href: "/courses", icon: BookOpen },
    { label: "My Progress", href: "/progress", icon: GraduationCap },
    { label: "Certificates", href: "/certificates", icon: Award },
    { label: "AI Tutor", href: "/tutor", icon: Sparkles },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
  INSTRUCTOR: [
    { label: "Overview", href: "/instructor", icon: LayoutDashboard },
    { label: "My Courses", href: "/instructor/courses", icon: BookOpen },
    { label: "Create Course", href: "/instructor/courses/create", icon: PlusCircle },
    { label: "Reports", href: "/instructor/reports", icon: BarChart3 },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
  ADMIN: [
    { label: "Overview", href: "/admin", icon: LayoutDashboard },
    { label: "Users", href: "/admin/users", icon: Users },
    { label: "Courses", href: "/admin/courses", icon: BookOpen },
    { label: "Categories", href: "/admin/categories", icon: FolderTree },
    { label: "Reports", href: "/admin/reports", icon: BarChart3 },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
  MANAGER: [
    { label: "Overview", href: "/manager", icon: LayoutDashboard },
    { label: "Team", href: "/manager/team", icon: UsersRound },
    { label: "Assign Course", href: "/manager/assign-course", icon: ClipboardList },
    { label: "Reports", href: "/manager/reports", icon: BarChart3 },
    { label: "Settings", href: "/settings", icon: Settings },
  ],
};
