import Link from "next/link";
import { HeartPulse } from "lucide-react";

import { env } from "@/lib/env";

const footerLinks = [
  { label: "Features", href: "/#features" },
  { label: "How it works", href: "/#how-it-works" },
  { label: "Get started", href: "/#get-started" },
] as const;

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <HeartPulse className="size-4" aria-hidden="true" />
            </span>
            <span className="font-semibold tracking-tight">
              {env.appName}
            </span>
          </div>
          <p className="max-w-sm text-sm text-muted-foreground">
            Everyday care coordination for patients, families, and care teams.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <p className="text-xs text-muted-foreground">
          Built with care.
        </p>
      </div>
    </footer>
  );
}
