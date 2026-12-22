import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { OperatorDashboard } from "@/components/operator/operator-dashboard";

export const metadata: Metadata = { title: "Schedule Queue" };

export default function SchedulePage() {
  return (
    <RoleGuard allowedRoles={["operator"]}>
      <OperatorDashboard />
    </RoleGuard>
  );
}
