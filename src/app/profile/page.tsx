import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "Profile Settings" };

export default function ProfilePage() {
  return (
    <PagePlaceholder
      title="Profile Settings"
      description="Update your personal details, profile photo, and contact information."
    />
  );
}
