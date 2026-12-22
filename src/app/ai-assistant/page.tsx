import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "AI Health Assistant" };

export default function AiAssistantPage() {
  return (
    <PagePlaceholder
      title="AI Health Assistant"
      description="Ask everyday health questions and get helpful, private guidance from the WeCare assistant."
    />
  );
}
