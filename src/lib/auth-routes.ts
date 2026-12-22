import type { Route } from "next";

import type { UserRole } from "@/lib/api/models";

export const ROLE_DASHBOARD_PATHS = {
  patient: "/dashboard/patient",
  operator: "/dashboard/operator",
  admin: "/dashboard/admin",
} as const;

export type RoleDashboardPath =
  (typeof ROLE_DASHBOARD_PATHS)[UserRole];

export const ROLE_LABELS: Record<UserRole, string> = {
  patient: "Patient",
  operator: "Operator",
  admin: "Admin",
};

export function getDashboardPathForRole(role: UserRole): RoleDashboardPath {
  return ROLE_DASHBOARD_PATHS[role];
}

export function getLoginUrl(pathname: string): Route {
  const safePath =
    pathname.startsWith("/") && !pathname.startsWith("//") ? pathname : "/";

  return `/login?next=${encodeURIComponent(safePath)}` as Route;
}

export function sanitizeNextPath(
  value: string | null | undefined,
  fallback: Route = "/dashboard"
): Route {
  if (!value) {
    return fallback;
  }

  const trimmed = value.trim();
  const isInternalPath =
    trimmed.startsWith("/") &&
    !trimmed.startsWith("//") &&
    !trimmed.startsWith("/\\") &&
    !trimmed.startsWith("/login") &&
    !trimmed.startsWith("/register") &&
    !/[\u0000-\u001f]/.test(trimmed);

  return isInternalPath ? (trimmed as Route) : fallback;
}

export function getPostAuthRedirectPath(
  fallback: Route = "/dashboard"
): Route {
  if (typeof window === "undefined") {
    return fallback;
  }

  const params = new URLSearchParams(window.location.search);
  return sanitizeNextPath(params.get("next"), fallback);
}
