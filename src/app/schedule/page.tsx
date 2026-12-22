import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "Schedule Queue" };

export default function SchedulePage() {
  return (
    <PagePlaceholder
      title="Schedule Queue"
      description="Review appointment requests and manage the care team schedule from one queue."
    />
  );
}
