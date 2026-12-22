import type { Metadata } from "next";
import { Suspense } from "react";

import {
  SpecialistDetail,
  SpecialistDetailSkeleton,
} from "@/components/specialists/specialist-detail";

export const metadata: Metadata = { title: "Specialist Profile" };

export default function SpecialistDetailPage() {
  return (
    <Suspense fallback={<SpecialistDetailSkeleton />}>
      <SpecialistDetail />
    </Suspense>
  );
}
