import type { Metadata } from "next";

import { RoleDashboard } from "@/components/dashboard/role-dashboard";

export const metadata: Metadata = { title: "Patient Dashboard" };

export default function PatientDashboardPage() {
  return <RoleDashboard role="patient" />;
}
