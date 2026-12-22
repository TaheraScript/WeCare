import Link from "next/link";
import { HeartPulse } from "lucide-react";

import { XLogo } from "@/components/shared/x-logo";
import { env } from "@/lib/env";
import { footerQuickLinks } from "@/lib/navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-muted/20">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_auto]">
          <div className="flex max-w-sm flex-col gap-3">
            <Link
              href="/"
              className="flex w-fit items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <HeartPulse className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                {env.appName}
              </span>
            </Link>
            <p className="text-sm leading-6 text-muted-foreground">
              Everyday care coordination for patients, families, and care
              teams.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold tracking-tight">
              Quick Links
            </h2>
            <nav aria-label="Footer" className="mt-4 flex flex-col gap-2.5">
              {footerQuickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="w-fit text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-3">
            <h2 className="text-sm font-semibold tracking-tight">
              Stay Connected
            </h2>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Follow WeCare on X"
              className="flex w-fit items-center gap-2 rounded-md text-sm text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              <span className="flex size-9 items-center justify-center rounded-full border border-border/70 bg-background">
                <XLogo className="size-4" />
              </span>
              <span>Follow us on X</span>
            </a>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-brand-200/70 bg-brand-50/60 p-4 text-xs leading-6 text-muted-foreground dark:border-brand-900/60 dark:bg-brand-950/30">
          <p>
            <span className="font-medium text-foreground">
              Health disclaimer:
            </span>{" "}
            WeCare provides general health information and care coordination
            tools for educational purposes only. It is not a substitute for
            professional medical advice, diagnosis, or treatment. Always seek
            the guidance of a qualified healthcare provider with any questions
            regarding a medical condition, and call emergency services
            immediately if you believe you may have a medical emergency.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-2 border-t border-border/60 pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {env.appName}. All rights reserved.</p>
          <p>Everyday care coordination, built with care.</p>
        </div>
      </div>
    </footer>
  );
}
