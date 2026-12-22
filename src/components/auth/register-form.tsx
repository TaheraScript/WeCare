"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, Loader2, UserPlus, X } from "lucide-react";

import { AuthQueryError } from "@/components/auth/auth-query-error";
import { FormAlert } from "@/components/auth/form-alert";
import { GoogleAuthButton } from "@/components/auth/google-auth-button";
import { PasswordInput } from "@/components/auth/password-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { clearAuthToken } from "@/lib/api/session";
import { getPostAuthRedirectPath } from "@/lib/auth-routes";
import { signIn, signUp } from "@/lib/auth-client";
import {
  REGISTRATION_ROLES,
  getAuthErrorMessage,
  getPasswordRequirements,
  isRegistrationRole,
  validateRegistration,
  type RegistrationField,
  type RegistrationFieldErrors,
  type RegistrationRole,
} from "@/lib/auth-validation";
import { cn } from "@/lib/utils";

type PendingAction = "email" | "google" | null;

export function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<RegistrationRole>("patient");
  const [imageUrl, setImageUrl] = useState("");
  const [fieldErrors, setFieldErrors] = useState<RegistrationFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction>(null);
  const isBusy = pendingAction !== null;
  const passwordRequirements = getPasswordRequirements(password);

  function clearFieldError(field: RegistrationField) {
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

    const errors = validateRegistration({
      name,
      email,
      password,
      role,
      imageUrl,
    });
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
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        image: imageUrl.trim() || undefined,
        callbackURL: redirectTo,
      };

      const result = await signUp.email(payload);

      if (result.error) {
        setFormError(
          getAuthErrorMessage(
            result.error,
            "Unable to create your account. Please try again."
          )
        );
        setPendingAction(null);
        return;
      }

      clearAuthToken();
      router.replace(redirectTo);
      router.refresh();
    } catch (error) {
      setFormError(
        getAuthErrorMessage(
          error,
          "Unable to create your account. Please try again."
        )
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
        newUserCallbackURL: redirectTo,
        errorCallbackURL: "/register",
      });

      if (result.error) {
        setFormError(
          getAuthErrorMessage(
            result.error,
            "Unable to start Google sign-up. Please try again."
          )
        );
        setPendingAction(null);
      }
    } catch (error) {
      setFormError(
        getAuthErrorMessage(
          error,
          "Unable to start Google sign-up. Please try again."
        )
      );
      setPendingAction(null);
    }
  }

  const passwordDescribedBy = [
    "register-password-requirements",
    fieldErrors.password ? "register-password-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

  const roleDescribedBy = [
    "register-role-help",
    fieldErrors.role ? "register-role-error" : null,
  ]
    .filter(Boolean)
    .join(" ");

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

      <FormAlert title="Unable to create account" message={formError} />

      <GoogleAuthButton
        isLoading={pendingAction === "google"}
        disabled={pendingAction === "email"}
        loadingLabel="Connecting to Google..."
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
            Or register with email
          </span>
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-name">Name</Label>
        <Input
          id="register-name"
          name="name"
          autoComplete="name"
          placeholder="Alex Morgan"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            clearFieldError("name");
          }}
          disabled={isBusy}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={
            fieldErrors.name ? "register-name-error" : undefined
          }
        />
        {fieldErrors.name ? (
          <p id="register-name-error" className="text-sm text-destructive">
            {fieldErrors.name}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-email">Email</Label>
        <Input
          id="register-email"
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
          aria-describedby={
            fieldErrors.email ? "register-email-error" : undefined
          }
        />
        {fieldErrors.email ? (
          <p id="register-email-error" className="text-sm text-destructive">
            {fieldErrors.email}
          </p>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-password">Password</Label>
        <PasswordInput
          id="register-password"
          name="password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            clearFieldError("password");
          }}
          disabled={isBusy}
          aria-invalid={Boolean(fieldErrors.password)}
          aria-describedby={passwordDescribedBy}
        />
        {fieldErrors.password ? (
          <p id="register-password-error" className="text-sm text-destructive">
            {fieldErrors.password}
          </p>
        ) : null}
        <ul
          id="register-password-requirements"
          aria-live="polite"
          className="flex flex-wrap gap-x-4 gap-y-1.5"
        >
          {passwordRequirements.map((requirement) => (
            <li
              key={requirement.key}
              className={cn(
                "flex items-center gap-1.5 text-xs",
                requirement.met
                  ? "text-brand-800 dark:text-brand-300"
                  : "text-muted-foreground"
              )}
            >
              {requirement.met ? (
                <Check className="size-3.5" aria-hidden="true" />
              ) : (
                <X className="size-3.5" aria-hidden="true" />
              )}
              {requirement.label}
            </li>
          ))}
        </ul>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-role">Role</Label>
        <Select
          value={role}
          disabled={isBusy}
          onValueChange={(value) => {
            if (isRegistrationRole(value)) {
              setRole(value);
              clearFieldError("role");
            }
          }}
        >
          <SelectTrigger
            id="register-role"
            className="w-full"
            disabled={isBusy}
            aria-invalid={Boolean(fieldErrors.role)}
            aria-describedby={roleDescribedBy}
          >
            <SelectValue placeholder="Select your role" />
          </SelectTrigger>
          <SelectContent>
            {REGISTRATION_ROLES.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {fieldErrors.role ? (
          <p id="register-role-error" className="text-sm text-destructive">
            {fieldErrors.role}
          </p>
        ) : null}
        <p
          id="register-role-help"
          className="text-xs leading-5 text-muted-foreground"
        >
          Patient accounts book care. Doctor / Operator accounts manage
          schedules and care operations. Admin accounts are created internally
          and cannot be registered publicly.
        </p>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="register-image-url">
          Profile image URL
          <span className="text-xs font-normal text-muted-foreground">
            (optional)
          </span>
        </Label>
        <Input
          id="register-image-url"
          name="imageUrl"
          type="url"
          inputMode="url"
          placeholder="https://example.com/avatar.jpg"
          value={imageUrl}
          onChange={(event) => {
            setImageUrl(event.target.value);
            clearFieldError("imageUrl");
          }}
          disabled={isBusy}
          aria-invalid={Boolean(fieldErrors.imageUrl)}
          aria-describedby={
            fieldErrors.imageUrl
              ? "register-image-url-error"
              : "register-image-url-help"
          }
        />
        {fieldErrors.imageUrl ? (
          <p
            id="register-image-url-error"
            className="text-sm text-destructive"
          >
            {fieldErrors.imageUrl}
          </p>
        ) : (
          <p
            id="register-image-url-help"
            className="text-xs text-muted-foreground"
          >
            Paste a direct link to a profile photo, or leave this blank.
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isBusy}>
        {pendingAction === "email" ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <UserPlus className="size-4" aria-hidden="true" />
        )}
        {pendingAction === "email" ? "Creating account..." : "Create account"}
      </Button>

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href="/login"
          className="rounded-control font-medium text-brand-800 underline-offset-4 outline-none hover:underline focus-visible:ring-3 focus-visible:ring-ring"
        >
          Login
        </Link>
      </p>
    </form>
  );
}
