"use client";

import type { UserRole } from "@/lib/api/models";
import { authClient } from "@/lib/auth-client";

export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  image: string | null;
  role: UserRole;
}

interface RawSessionUser {
  id?: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  role?: unknown;
}

function normalizeRole(role: unknown): UserRole {
  if (role === "operator" || role === "admin") {
    return role;
  }

  return "patient";
}

export function useCurrentUser() {
  const { data: session, isPending, error, refetch } = authClient.useSession();
  const rawUser = session?.user as RawSessionUser | undefined;
  const user: CurrentUser | null = rawUser?.id
    ? {
        id: rawUser.id,
        name: rawUser.name?.trim() || rawUser.email?.trim() || "WeCare user",
        email: rawUser.email?.trim() || "",
        image: rawUser.image?.trim() || null,
        role: normalizeRole(rawUser.role),
      }
    : null;

  return { user, isPending, error, refetch };
}
