import type { UserRole } from "@/lib/api/models";

export const primaryNavigation = [
  { label: "Home", href: "/" },
  { label: "Find Specialists", href: "/specialists" },
  { label: "Clinics & Departments", href: "/departments" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "AI Health Assistant", href: "/ai-assistant" },
] as const;

export const footerQuickLinks = primaryNavigation;

export const accountRoutes = {
  dashboard: "/dashboard",
  appointments: "/appointments",
  schedule: "/schedule",
  profile: "/profile",
} as const;

export type AccountLinkKey = "dashboard" | "appointments" | "profile";

export interface AccountLinkItem {
  key: AccountLinkKey;
  label: string;
  href:
    | typeof accountRoutes.dashboard
    | typeof accountRoutes.appointments
    | typeof accountRoutes.schedule
    | typeof accountRoutes.profile;
}

export function getAppointmentsLink(
  role: UserRole
): AccountLinkItem {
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
      href: accountRoutes.dashboard,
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
