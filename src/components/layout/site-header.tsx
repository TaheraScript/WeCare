"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Bookmark,
  CalendarDays,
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

import { useAuth } from "@/components/auth/auth-provider";
import { UserDropdown } from "@/components/layout/user-dropdown";
import { UserIdentity } from "@/components/layout/user-identity";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { WeCareLogo } from "@/components/shared/wecare-logo";
import { Button } from "@/components/ui/button";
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
  saved: Bookmark,
  profile: Settings,
};

export function SiteHeader() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { user, isPending, logout, isLoggingOut } = useAuth();
  const accountLinks = user ? getAccountLinks(user.role) : [];

  const closeMenu = () => setIsMenuOpen(false);

  async function handleLogout() {
    closeMenu();
    await logout("/");
  }

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-control outline-none focus-visible:ring-3 focus-visible:ring-ring"
          onClick={closeMenu}
          aria-label="WeCare home"
        >
          <WeCareLogo />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 xl:flex"
        >
          {primaryNavigation.map((item) => {
            const active = isNavigationActive(pathname, item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative inline-flex h-11 items-center rounded-control px-3 text-sm font-medium transition-colors duration-200 ease-settle outline-none focus-visible:ring-3 focus-visible:ring-ring",
                  active
                    ? "text-foreground"
                    : "text-muted-foreground hover:bg-brand-50/70 hover:text-foreground"
                )}
              >
                {item.label}
                {active ? (
                  <span
                    className="absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-clay-500"
                    aria-hidden="true"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 xl:flex">
          <ThemeToggle />
          {isPending ? (
            <div
              className="h-11 w-36 animate-pulse rounded-control bg-muted"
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
            className="overflow-hidden border-t border-border bg-background xl:hidden"
          >
            <div className="mx-auto flex max-h-[calc(100svh-4rem)] w-full max-w-7xl flex-col gap-1 overflow-y-auto px-4 py-5 sm:px-6">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-muted-foreground">Appearance</span>
                <ThemeToggle />
              </div>
              <nav aria-label="Mobile primary" className="flex flex-col gap-1">
                {primaryNavigation.map((item) => {
                  const active = isNavigationActive(pathname, item.href);

                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={closeMenu}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-11 items-center rounded-control px-3.5 py-2.5 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                        active
                          ? "bg-brand-50 text-brand-900"
                          : "text-muted-foreground hover:bg-brand-50/70 hover:text-foreground"
                      )}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="my-4 h-px bg-border" aria-hidden="true" />

              {isPending ? (
                <div className="flex flex-col gap-2 px-1" aria-hidden="true">
                  <div className="h-16 w-full animate-pulse rounded-panel bg-muted" />
                  <div className="h-11 w-full animate-pulse rounded-control bg-muted" />
                </div>
              ) : user ? (
                <div className="flex flex-col gap-3">
                  <div className="rounded-panel border border-border bg-card p-3.5">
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
                          className="flex min-h-11 items-center gap-2.5 rounded-control px-3.5 py-2.5 text-sm font-medium text-muted-foreground transition-colors outline-none hover:bg-brand-50/70 hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring"
                        >
                          <Icon className="size-4" aria-hidden="true" />
                          {link.label}
                        </Link>
                      );
                    })}
                  </div>

                  <Button
                    variant="outline"
                    className="mt-1 w-full justify-start text-destructive hover:border-destructive/30 hover:bg-destructive/5 hover:text-destructive"
                    disabled={isLoggingOut}
                    onClick={() => {
                      void handleLogout();
                    }}
                  >
                    {isLoggingOut ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <LogOut className="size-4" aria-hidden="true" />
                    )}
                    {isLoggingOut ? "Logging out..." : "Logout"}
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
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
