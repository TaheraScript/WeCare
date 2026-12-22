import type { UserRole } from "@/lib/api/models";
import {
  getDashboardPathForRole,
  type RoleDashboardPath,
} from "@/lib/auth-routes";

export const primaryNavigation = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/specialists" },
  { label: "Clinics & Departments", href: "/departments" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
] as const;

export const footerQuickLinks = [
  ...primaryNavigation,
  { label: "About WeCare", href: "/about" },
  { label: "Contact and Support", href: "/contact" },
] as const;

export const accountRoutes = {
  appointments: "/appointments",
  schedule: "/schedule",
  profile: "/profile",
} as const;

export type AccountLinkKey = "dashboard" | "appointments" | "profile";

export type AccountLinkHref =
  | RoleDashboardPath
  | typeof accountRoutes.appointments
  | typeof accountRoutes.schedule
  | typeof accountRoutes.profile;

export interface AccountLinkItem {
  key: AccountLinkKey;
  label: string;
  href: AccountLinkHref;
}

export function getAppointmentsLink(role: UserRole): AccountLinkItem {
  if (role === "patient") {
    return {
      key: "appointments",
      label: "My Appointments",
      href: accountRoutes.appointments,
    };
  }

  return {
    key: "appointments",
    label: "Schedule Queue",
    href: accountRoutes.schedule,
  };
}

export function getAccountLinks(role: UserRole): AccountLinkItem[] {
  return [
    {
      key: "dashboard",
      label: "Dashboard",
      href: getDashboardPathForRole(role),
    },
    getAppointmentsLink(role),
    {
      key: "profile",
      label: "Profile Settings",
      href: accountRoutes.profile,
    },
  ];
}

export function isNavigationActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
