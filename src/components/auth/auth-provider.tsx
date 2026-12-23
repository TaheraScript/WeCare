"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

import { toast } from "sonner";

import type { UserRole } from "@/lib/api/models";
import { clearAuthToken } from "@/lib/api/session";
import { authClient, useSession } from "@/lib/auth-client";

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
  isActive?: boolean;
}

export type LogoutDestination = "/" | "/login";

interface AuthContextValue {
  user: CurrentUser | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  isPending: boolean;
  error: unknown;
  refetch: () => Promise<void>;
  logout: (redirectTo?: LogoutDestination) => Promise<void>;
  isLoggingOut: boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function normalizeRole(role: unknown): UserRole {
  if (role === "operator" || role === "admin") {
    return role;
  }

  return "patient";
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { data: session, isPending, error, refetch } = useSession();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const inactiveSignOutStarted = useRef(false);
  const rawUser = session?.user as RawSessionUser | undefined;
  const isInactive = rawUser?.isActive === false;
  const user: CurrentUser | null =
    rawUser?.id && !isInactive
      ? {
          id: rawUser.id,
          name:
            rawUser.name?.trim() || rawUser.email?.trim() || "WeCare user",
          email: rawUser.email?.trim() || "",
          image: rawUser.image?.trim() || null,
          role: normalizeRole(rawUser.role),
        }
      : null;

  useEffect(() => {
    if (!isInactive || inactiveSignOutStarted.current) {
      return;
    }

    inactiveSignOutStarted.current = true;
    void authClient
      .signOut()
      .catch(() => undefined)
      .finally(async () => {
        clearAuthToken();
        await refetch().catch(() => undefined);
        inactiveSignOutStarted.current = false;
      });
  }, [isInactive, refetch]);

  const logout = useCallback(
    async (redirectTo: LogoutDestination = "/") => {
      if (isLoggingOut) {
        return;
      }

      setIsLoggingOut(true);

      try {
        await authClient.signOut().catch(() => undefined);
        clearAuthToken();
        await refetch().catch(() => undefined);
      } finally {
        setIsLoggingOut(false);
      }

      router.replace(redirectTo);
      router.refresh();
      toast.success("Signed out successfully");
    },
    [isLoggingOut, refetch, router]
  );

  const value: AuthContextValue = {
    user,
    role: user?.role ?? null,
    isAuthenticated: user !== null,
    isPending,
    error,
    refetch,
    logout,
    isLoggingOut,
  };

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }

  return context;
}
