import type { Metadata } from "next";
import { Suspense } from "react";

import {
  SpecialistsDirectory,
  SpecialistsDirectorySkeleton,
} from "@/components/specialists/specialists-directory";

export const metadata: Metadata = { title: "Find Specialists" };

export default function SpecialistsPage() {
  return (
    <Suspense fallback={<SpecialistsDirectorySkeleton />}>
      <SpecialistsDirectory />
    </Suspense>
  );
}
