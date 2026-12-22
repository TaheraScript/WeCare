import type { ReactNode } from "react";

import { RoleGuard } from "@/components/auth/role-guard";

const PROFILE_ROLES = ["patient", "operator", "admin"] as const;

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <RoleGuard allowedRoles={PROFILE_ROLES}>{children}</RoleGuard>;
}
