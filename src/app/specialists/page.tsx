import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "Find Specialists" };

export default function SpecialistsPage() {
  return (
    <PagePlaceholder
      title="Find Specialists"
      description="Browse verified specialists by department, location, and availability. Specialist discovery is coming next."
    />
  );
}
