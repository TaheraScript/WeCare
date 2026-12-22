import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "How It Works" };

export default function HowItWorksPage() {
  return (
    <PagePlaceholder
      title="How It Works"
      description="See how WeCare brings appointments, care team conversations, and everyday health routines together."
    />
  );
}
