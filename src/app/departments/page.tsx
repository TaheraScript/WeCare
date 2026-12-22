import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "Clinics & Departments" };

export default function DepartmentsPage() {
  return (
    <PagePlaceholder
      title="Clinics & Departments"
      description="Explore WeCare clinics and departments to find the right care team for your needs."
    />
  );
}
