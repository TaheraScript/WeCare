import type { Metadata } from "next";

import { PagePlaceholder } from "@/components/shared/page-placeholder";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <PagePlaceholder
      title="Register"
      description="Create your WeCare account to connect with specialists and coordinate your care in one place."
    />
  );
}
