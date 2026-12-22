"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import { AccessDenied } from "@/components/auth/access-denied";
import {
  AuthGuardError,
  AuthGuardLoading,
} from "@/components/auth/auth-guard-states";
import { useAuth } from "@/components/auth/auth-provider";
import { getLoginUrl } from "@/lib/auth-routes";
import { isUnauthorizedAuthError } from "@/lib/auth-validation";
import type { UserRole } from "@/lib/api/models";

interface RoleGuardProps {
  allowedRoles: readonly UserRole[];
  children: ReactNode;
}

export function RoleGuard({ allowedRoles, children }: RoleGuardProps) {
  const { user, isPending, error, refetch } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const unauthorizedError = isUnauthorizedAuthError(error);
  const shouldRedirectToLogin =
    !isPending && !user && (!error || unauthorizedError);

  useEffect(() => {
    if (shouldRedirectToLogin) {
      router.replace(getLoginUrl(pathname));
    }
  }, [shouldRedirectToLogin, pathname, router]);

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

  if (!allowedRoles.includes(user.role)) {
    return (
      <AccessDenied currentRole={user.role} allowedRoles={allowedRoles} />
    );
  }

  return <>{children}</>;
}
