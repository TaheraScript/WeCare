import Link from "next/link";

import { WeCareLogo } from "@/components/shared/wecare-logo";
import { primaryNavigation } from "@/lib/navigation";

export function SiteHeaderFallback() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-background/95">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:h-20">
        <Link
          href="/"
          className="flex shrink-0 items-center rounded-control outline-none focus-visible:ring-3 focus-visible:ring-ring"
          aria-label="WeCare home"
        >
          <WeCareLogo />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 xl:flex"
        >
          {primaryNavigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="relative inline-flex h-11 items-center rounded-control px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-brand-50/70 hover:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div
          className="hidden h-11 w-36 animate-pulse rounded-control bg-muted xl:block"
          aria-hidden="true"
        />
        <div
          className="size-11 animate-pulse rounded-control bg-muted xl:hidden"
          aria-hidden="true"
        />
      </div>
    </header>
  );
}
