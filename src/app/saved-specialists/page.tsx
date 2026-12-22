import type { Metadata } from "next";

import { RoleGuard } from "@/components/auth/role-guard";
import { SavedSpecialistsClient } from "@/components/patient/saved-specialists-client";

export const metadata: Metadata = { title: "Saved Specialists" };

export default function SavedSpecialistsPage() {
  return (
    <RoleGuard allowedRoles={["patient"]}>
      <SavedSpecialistsClient />
    </RoleGuard>
  );
}
