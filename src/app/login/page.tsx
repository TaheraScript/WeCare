import type { Metadata } from "next";

import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Login" };

export default function LoginPage() {
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Login to WeCare"
      description="Sign in with your email and password, or continue with Google."
    >
      <LoginForm />
    </AuthShell>
  );
}
