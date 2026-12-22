import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth/role-guard";

export default function AdminRoleLayout({ children }: { children: ReactNode }) {
  return <RoleGuard allowedRoles={["admin"]}>{children}</RoleGuard>;
}
