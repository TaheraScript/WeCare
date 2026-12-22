import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "My Appointments" };

export default function AppointmentsPage() {
  return (
    <PagePlaceholder
      title="My Appointments"
      description="View, manage, and keep track of your upcoming and past WeCare appointments."
    />
  );
}
