import type { Metadata } from "next";

import { PatientDashboard } from "@/components/patient/patient-dashboard";

export const metadata: Metadata = { title: "Patient Dashboard" };

export default function PatientDashboardPage() {
  return <PatientDashboard />;
}
