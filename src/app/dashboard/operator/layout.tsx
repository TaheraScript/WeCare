import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth/role-guard";

export default function OperatorRoleLayout({ children }: { children: ReactNode }) {
  return <RoleGuard allowedRoles={["operator"]}>{children}</RoleGuard>;
}
