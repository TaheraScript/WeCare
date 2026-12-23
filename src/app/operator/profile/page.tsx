import type { Metadata } from "next";

import { DoctorProfileEditor } from "@/components/operator/doctor-profile-editor";

export const metadata: Metadata = { title: "Clinical Profile" };

export default function OperatorProfilePage() {
  return <DoctorProfileEditor />;
}
