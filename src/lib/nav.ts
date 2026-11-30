import {
  LayoutDashboard, BookOpen, CheckCircle2, Building2, Users, BarChart3, FileDown, Upload, Bell,
  UserCog, CalendarRange, ScrollText, Settings, ClipboardCheck, FilePlus2, FileText, Library, Send, UserCircle,
} from "lucide-react";
import type { AppRole } from "./constants";

export interface NavItem {
  label: string;
  to: string;
  search?: Record<string, string>;
  icon: typeof LayoutDashboard;
}

export const NAV: Record<AppRole, NavItem[]> = {
  iqac_admin: [
    { label: "Dashboard", to: "/app/iqac", icon: LayoutDashboard },
    { label: "All Publications", to: "/app/iqac/publications", icon: BookOpen },
    { label: "Verification & Approval", to: "/app/iqac/verification", icon: ClipboardCheck },
    { label: "Schools / Institutes", to: "/app/iqac/institutes", icon: Building2 },
    { label: "Faculty Management", to: "/app/iqac/faculty", icon: Users },
    { label: "Research Analytics", to: "/app/iqac/analytics", icon: BarChart3 },
    { label: "Reports & Export", to: "/app/iqac/reports", icon: FileDown },
    { label: "Excel Import", to: "/app/iqac/import", icon: Upload },
    { label: "Notifications", to: "/app/notifications", icon: Bell },
    { label: "User Management", to: "/app/iqac/users", icon: UserCog },
    { label: "Academic Years", to: "/app/iqac/years", icon: CalendarRange },
    { label: "Audit Logs", to: "/app/iqac/audit", icon: ScrollText },
    { label: "Settings", to: "/app/iqac/settings", icon: Settings },
  ],
  school_principal: [
    { label: "Dashboard", to: "/app/principal", icon: LayoutDashboard },
    { label: "Faculty Members", to: "/app/principal/faculty", icon: Users },
    { label: "Institute Publications", to: "/app/principal/publications", icon: BookOpen },
    { label: "Principal Review", to: "/app/principal/review", icon: ClipboardCheck },
    { label: "Approved Publications", to: "/app/principal/approved", icon: CheckCircle2 },
    { label: "Research Analytics", to: "/app/principal/analytics", icon: BarChart3 },
    { label: "Reports & Export", to: "/app/principal/reports", icon: FileDown },
    { label: "Notifications", to: "/app/notifications", icon: Bell },
    { label: "My Profile", to: "/app/profile", icon: UserCircle },
  ],
  faculty: [
    { label: "Dashboard", to: "/app/faculty", icon: LayoutDashboard },
    { label: "My Publications", to: "/app/faculty/publications", icon: BookOpen },
    { label: "Add Publication", to: "/app/faculty/new", icon: FilePlus2 },
    { label: "Research Articles", to: "/app/faculty/articles", icon: FileText },
    { label: "Books & Chapters", to: "/app/faculty/books", icon: Library },
    { label: "My Submissions", to: "/app/faculty/submissions", icon: Send },
    { label: "Notifications", to: "/app/notifications", icon: Bell },
    { label: "My Profile", to: "/app/profile", icon: UserCircle },
  ],
};
