"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  CalendarDays,
  HeartPulse,
  LayoutDashboard,
  Loader2,
  LogIn,
  LogOut,
  Menu,
  Settings,
  UserPlus,
  X,
  type LucideIcon,
} from "lucide-react";

import { UserDropdown } from "@/components/layout/user-dropdown";
import { UserIdentity } from "@/components/layout/user-identity";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/use-current-user";
import { clearAuthToken } from "@/lib/api/session";
import { authClient } from "@/lib/auth-client";
import { env } from "@/lib/env";
import {
  getAccountLinks,
  isNavigationActive,
  primaryNavigation,
  type AccountLinkKey,
} from "@/lib/navigation";
import { cn } from "@/lib/utils";

const accountIcons: Record<AccountLinkKey, LucideIcon> = {
  dashboard: LayoutDashboard,
  appointments: CalendarDays,
  profile: Settings,
};

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const shouldReduceMotion = useReducedMotion();
  const { user, isPending } = useCurrentUser();
  const accountLinks = user ? getAccountLinks(user.role) : [];

  const closeMenu = () => setIsMenuOpen(false);

  const handleLogout = useCallback(async () => {
    if (isLoggingOut) {
      return;
    }

    setIsLoggingOut(true);
    await authClient.signOut().catch(() => undefined);
    clearAuthToken();
    setIsMenuOpen(false);
    setIsLoggingOut(false);
    router.push("/");
    router.refresh();
  }, [isLoggingOut, router]);

  return (
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          onClick={closeMenu}
        >
          <motion.span
            whileHover={
              shouldReduceMotion ? undefined : { rotate: 6, scale: 1.04 }
            }
            transition={{ type: "spring", stiffness: 400, damping: 20 }}
            className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm"
          >
            <HeartPulse className="size-5" aria-hidden="true" />
          </motion.span>
          <span className="text-lg font-semibold tracking-tight">
            {env.appName}
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {primaryNavigation.map((item) => {
            const active = isNavigationActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-md px-2.5 py-2 text-sm font-medium transition-colors",
                  active
                    ? "text-primary"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                {item.label}
                {active ? (
                  <span
                    className="absolute inset-x-2.5 -bottom-0.5 h-0.5 rounded-full bg-primary"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          {isPending ? (
            <div
              className="h-9 w-32 animate-pulse rounded-full bg-muted"
              aria-hidden="true"
            />
          ) : user ? (
            <UserDropdown
              user={user}
              isLoggingOut={isLoggingOut}
              onLogout={handleLogout}
            />
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">
                  <LogIn className="size-4" aria-hidden="true" />
                  Login
                </Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/register">
                  <UserPlus className="size-4" aria-hidden="true" />
                  Register
                </Link>
              </Button>
            </>
          )}
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="xl:hidden"
          aria-expanded={isMenuOpen}
          aria-controls="mobile-navigation"
          aria-label={
            isMenuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          onClick={() => setIsMenuOpen((open) => !open)}
        >
          {isMenuOpen ? (
            <X className="size-5" aria-hidden="true" />
          ) : (
            <Menu className="size-5" aria-hidden="true" />
          )}
        </Button>
      </div>

      <AnimatePresence initial={false}>
        {isMenuOpen ? (
          <motion.nav
            id="mobile-navigation"
            aria-label="Mobile"
            initial={shouldReduceMotion ? false : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={
              shouldReduceMotion
                ? { opacity: 0 }
                : { opacity: 0, height: 0 }
            }
            transition={{ duration: 0.24, ease: "easeOut" }}
            className="overflow-hidden border-t border-border/60 xl:hidden"
          >
            <div className="mx-auto flex max-h-[calc(100svh-4rem)] w-full max-w-7xl flex-col gap-1 overflow-y-auto px-4 py-4 sm:px-6">
              <nav
                aria-label="Mobile primary"
                className="flex flex-col gap-1"
              >
                {primaryNavigation.map((item) => {
                  const active = isNavigationActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                        active
                          ? "bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300"
                          : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="my-3 h-px bg-border" aria-hidden="true" />

              {isPending ? (
                <div className="flex flex-col gap-2 px-1" aria-hidden="true">
                  <div className="h-14 w-full animate-pulse rounded-xl bg-muted" />
                  <div className="h-9 w-full animate-pulse rounded-md bg-muted" />
                </div>
              ) : user ? (
                <div className="flex flex-col gap-2">
                  <div className="rounded-xl border border-border/70 bg-muted/30 p-3">
                    <UserIdentity user={user} />
                  </div>

                  <div className="flex flex-col gap-1">
                    {accountLinks.map((link) => {
                      const Icon = accountIcons[link.key];

                      return (
                        <Link
                          key={link.key}
                          href={link.href}
                          onClick={closeMenu}
                          className="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                        >
                          <Icon className="size-4" aria-hidden="true" />
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    className="mt-1 w-full justify-start text-destructive hover:text-destructive"
                    disabled={isLoggingOut}
                    onClick={() => {
                      void handleLogout();
                    }}
                  >
                    {isLoggingOut ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <LogOut className="size-4" aria-hidden="true" />
                    )}
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Button asChild variant="outline" className="w-full">
                    <Link href="/login" onClick={closeMenu}>
                      <LogIn className="size-4" aria-hidden="true" />
                      Login
                    </Link>
                  </Button>
                  <Button asChild className="w-full">
                    <Link href="/register" onClick={closeMenu}>
                      <UserPlus className="size-4" aria-hidden="true" />
                      Register
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
