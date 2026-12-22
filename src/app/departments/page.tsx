import type { Metadata } from "next";

import { DepartmentsClient } from "@/components/departments/departments-client";

export const metadata: Metadata = { title: "Clinics & Departments" };

export default function DepartmentsPage() {
  return <DepartmentsClient />;
}
