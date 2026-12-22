import type { Metadata } from "next";

import { OperatorDashboard } from "@/components/operator/operator-dashboard";

export const metadata: Metadata = { title: "Operator Dashboard" };

export default function OperatorDashboardPage() {
  return <OperatorDashboard />;
}
