import { Suspense, type ReactNode } from "react";

import { AuthGuardLoading } from "@/components/auth/auth-guard-states";
import { RoleGuard } from "@/components/auth/role-guard";

const BOOKING_ROLES = ["patient"] as const;

export default function BookingLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={<AuthGuardLoading message="Checking your session..." />}
    >
      <RoleGuard allowedRoles={BOOKING_ROLES}>{children}</RoleGuard>
    </Suspense>
  );
}
