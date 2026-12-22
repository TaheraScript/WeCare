import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Register" };

export default function RegisterPage() {
  return (
    <AuthShell
      eyebrow="Join WeCare"
      title="Create your account"
      description="Register as a patient or a doctor / operator, or continue with Google."
    >
      <RegisterForm />
    </AuthShell>
  );
}
