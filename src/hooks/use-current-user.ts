"use client";

import { useAuth } from "@/components/auth/auth-provider";

export type { CurrentUser } from "@/components/auth/auth-provider";

export function useCurrentUser() {
  const { user, isPending, error, refetch } = useAuth();
  return { user, isPending, error, refetch };
}
