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
  savedSpecialists: "/saved-specialists",
} as const;

export type AccountLinkKey =
  | "dashboard"
  | "appointments"
  | "saved"
  | "profile";

export type AccountLinkHref =
  | RoleDashboardPath
  | typeof accountRoutes.appointments
  | typeof accountRoutes.schedule
  | typeof accountRoutes.profile
  | typeof accountRoutes.savedSpecialists;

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
  const links: AccountLinkItem[] = [
    {
      key: "dashboard",
      label: "Dashboard",
      href: getDashboardPathForRole(role),
    },
    getAppointmentsLink(role),
  ];

  if (role === "patient") {
    links.push({
      key: "saved",
      label: "Saved Specialists",
      href: accountRoutes.savedSpecialists,
    });
  }

  links.push({
    key: "profile",
    label: "Profile Settings",
    href: accountRoutes.profile,
  });

  return links;
}

export function isNavigationActive(pathname: string, href: string): boolean {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}
