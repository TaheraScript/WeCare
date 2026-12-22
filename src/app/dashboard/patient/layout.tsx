import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth/role-guard";

export default function PatientRoleLayout({ children }: { children: ReactNode }) {
  return <RoleGuard allowedRoles={["patient"]}>{children}</RoleGuard>;
}
