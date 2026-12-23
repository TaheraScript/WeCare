"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogIn } from "lucide-react";

import { AuthQueryError } from "@/components/auth/auth-query-error";
import { FormAlert } from "@/components/auth/form-alert";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { clearAuthToken } from "@/lib/api/session";
import { getPostAuthRedirectPath } from "@/lib/auth-routes";
import { signIn, signOut } from "@/lib/auth-client";
import {
  getAuthErrorMessage,
  validateLogin,
  type LoginFieldErrors,
} from "@/lib/auth-validation";

type PendingAction = "email" | "google" | null;

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const isBusy = pendingAction !== null;

  function clearFieldError(field: keyof LoginFieldErrors) {
    setFieldErrors((previous) => {
      if (!previous[field]) {
        return previous;
      }

      const next = { ...previous };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const errors = validateLogin({ email, password });
    setFieldErrors(errors);

    if (Object.keys(errors).length > 0) {
      setFormError("Please fix the highlighted fields and try again.");
      return;
    }

    if (isBusy) {
      return;
    }

    setPendingAction("email");

    try {
      const redirectTo = getPostAuthRedirectPath("/dashboard");
      const result = await signIn.email({
        email: email.trim(),
        password,
        rememberMe: true,
        callbackURL: redirectTo,
      });

      if (result.error) {
        setFormError(
          getAuthErrorMessage(
            result.error,
            "Unable to sign in. Please try again."
          )
        );
        setPendingAction(null);
        return;
      }

      const signedInUser = (
        result.data as { user?: { isActive?: boolean } } | null | undefined
      )?.user;

      if (signedInUser?.isActive === false) {
        await signOut().catch(() => undefined);
        clearAuthToken();
        setFormError(
          "This account is suspended. Contact WeCare support to reactivate your access."
        );
        setPendingAction(null);
        return;
      }

      clearAuthToken();
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setFormError(
        getAuthErrorMessage(error, "Unable to sign in. Please try again.")
      );
      setPendingAction(null);
    }
  }

  async function handleGoogleSignIn() {
    if (isBusy) {
      return;
    }

    setFormError(null);
    setPendingAction("google");

    try {
      const redirectTo = getPostAuthRedirectPath("/dashboard");
      const result = await signIn.social({
        provider: "google",
        callbackURL: redirectTo,
        errorCallbackURL: "/login",
      });

      if (result.error) {
        setFormError(
          getAuthErrorMessage(
            result.error,
            "Unable to start Google sign-in. Please try again."
          )
        );
        setPendingAction(null);
      }
    } catch (error) {
      setFormError(
        getAuthErrorMessage(
          error,
          "Unable to start Google sign-in. Please try again."
        )
      );
      setPendingAction(null);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={isBusy}
      className="flex flex-col gap-5"
    >
      <Suspense fallback={null}>
        <AuthQueryError />
      </Suspense>

      <FormAlert title="Unable to sign in" message={formError} />

      <GoogleAuthButton
        isLoading={pendingAction === "google"}
        disabled={pendingAction === "email"}
        onClick={() => {
          void handleGoogleSignIn();
        }}
      />

      <div className="relative">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <span className="w-full border-t border-border/70" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-card px-3 text-xs text-muted-foreground">
            Or continue with email
          </span>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="login-email">Email</Label>
        <Input
          id="login-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            clearFieldError("email");
          }}
          disabled={isBusy}
          aria-invalid={Boolean(fieldErrors.email)}
          aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
        />
        {fieldErrors.email ? (
          <p id="login-email-error" className="text-sm text-destructive">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="login-password">Password</Label>
        <PasswordInput
          id="login-password"
          name="password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearFieldError("password");
          }}
          disabled={isBusy}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={
            fieldErrors.password ? "login-password-error" : undefined
          }
        />
        {fieldErrors.password ? (
          <p id="login-password-error" className="text-sm text-destructive">
            {fieldErrors.password}
          </p>
        ) : null}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
        {pendingAction === "email" ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <LogIn className="size-4" aria-hidden="true" />
        )}
        {pendingAction === "email" ? "Signing in..." : "Login"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link
          href="/register"
          className="rounded-control font-medium text-brand-800 underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
        >
          Register
        </Link>
      </p>
    </form>
  );
}
