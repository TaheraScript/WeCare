import type { Metadata } from "next";

import { AiHealthAssistant } from "@/components/ai/ai-health-assistant";

export const metadata: Metadata = { title: "AI Health Assistant" };

export default function AiAssistantPage() {
  return <AiHealthAssistant />;
}
