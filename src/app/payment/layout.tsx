import { Suspense, type ReactNode } from "react";

import { AuthGuardLoading } from "@/components/auth/auth-guard-states";
import { RoleGuard } from "@/components/auth/role-guard";

export default function PaymentLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<AuthGuardLoading message="Checking your session..." />}>
      <RoleGuard allowedRoles={["patient"]}>{children}</RoleGuard>
    </Suspense>
  );
}
