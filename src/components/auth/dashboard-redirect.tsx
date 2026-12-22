"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import {
  AuthGuardError,
  AuthGuardLoading,
} from "@/components/auth/auth-guard-states";
import { useAuth } from "@/components/auth/auth-provider";
import {
  getDashboardPathForRole,
  getLoginUrl,
} from "@/lib/auth-routes";
import { isUnauthorizedAuthError } from "@/lib/auth-validation";

export function DashboardRedirect() {
  const { user, isPending, error, refetch } = useAuth();
  const router = useRouter();
  const unauthorizedError = isUnauthorizedAuthError(error);
  const shouldRedirectToLogin =
    !isPending && !user && (!error || unauthorizedError);
  const role = user?.role ?? null;

  useEffect(() => {
    if (shouldRedirectToLogin) {
      router.replace(getLoginUrl("/dashboard"));
      return;
    }

    if (!isPending && role) {
      router.replace(getDashboardPathForRole(role));
    }
  }, [shouldRedirectToLogin, isPending, role, router]);

  if (isPending) {
    return <AuthGuardLoading message="Checking your session..." />;
  }

  if (!user) {
    if (error && !unauthorizedError) {
      return (
        <AuthGuardError
          onRetry={() => {
            void refetch();
          }}
        />
      );
    }

    return <AuthGuardLoading message="Redirecting to login..." />;
  }

  return <AuthGuardLoading message="Opening your dashboard..." />;
}
