"use client";

import Link from "next/link";
import {
  ArrowLeft,
  LayoutDashboard,
  Loader2,
  LogOut,
  ShieldAlert,
} from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/lib/api/models";
import { ROLE_LABELS, getDashboardPathForRole } from "@/lib/auth-routes";

interface AccessDeniedProps {
  currentRole: UserRole;
  allowedRoles: readonly UserRole[];
}

export function AccessDenied({
  currentRole,
  allowedRoles,
}: AccessDeniedProps) {
  const { logout, isLoggingOut } = useAuth();
  const ownDashboardPath = getDashboardPathForRole(currentRole);
  const requiredRoles = allowedRoles
    .map((role) => ROLE_LABELS[role])
    .join(" or ");

  return (
    <section className="mx-auto flex w-full max-w-3xl flex-col items-start px-4 py-16 sm:px-6 lg:py-24">
      <div className="flex size-12 items-center justify-center rounded-control border border-destructive/25 bg-destructive/10 text-destructive">
        <ShieldAlert className="size-6" aria-hidden="true" />
      </div>

      <p className="mt-6 font-mono text-xs font-medium tracking-wide text-destructive">
        403 · Access denied
      </p>
      <h1 className="mt-2 font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
        This dashboard belongs to another role.
      </h1>
      <p className="mt-4 max-w-xl text-sm leading-7 text-pretty text-muted-foreground sm:text-base">
        Your account is signed in as{" "}
        <span className="font-medium text-foreground">
          {ROLE_LABELS[currentRole]}
        </span>
        , but this page requires {requiredRoles} access.
      </p>
      <p className="mt-3 max-w-xl border-t border-border pt-4 text-xs leading-6 text-muted-foreground">
        Frontend role guards keep navigation clear. WeCare-Server remains the
        final security boundary for every API request and action.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg">
          <Link href={ownDashboardPath}>
            <LayoutDashboard className="size-4" aria-hidden="true" />
            Go to my dashboard
          </Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/">
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to home
          </Link>
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          disabled={isLoggingOut}
          onClick={() => {
            void logout("/login");
          }}
        >
          {isLoggingOut ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <LogOut className="size-4" aria-hidden="true" />
          )}
          {isLoggingOut ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </section>
  );
}
