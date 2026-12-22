import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <PagePlaceholder
      title="Login"
      description="Sign in to your WeCare account to manage appointments, your profile, and your care team."
    />
  );
}
