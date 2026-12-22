import Link from "next/link";

import { XLogo } from "@/components/shared/x-logo";
import { WeCareLogo } from "@/components/shared/wecare-logo";
import { env } from "@/lib/env";
import { footerQuickLinks } from "@/lib/navigation";

export function SiteFooter() {
  return (
    <footer className="border-t border-brand-900 bg-brand-950 text-brand-50">
      <div className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:py-16">
        <div className="grid gap-10 border-b border-brand-50/15 pb-10 lg:grid-cols-[1.4fr_0.7fr_0.7fr]">
          <div className="flex max-w-md flex-col gap-5">
            <Link
              href="/"
              className="flex w-fit items-center rounded-control outline-none focus-visible:ring-3 focus-visible:ring-brand-50/80"
            >
              <WeCareLogo tone="inverse" />
            </Link>
            <p className="font-display text-3xl tracking-tight text-balance text-brand-50">
              Care, in one clear place.
            </p>
            <p className="max-w-sm text-sm leading-6 text-brand-50/65">
              Everyday care coordination for patients, families, care teams,
              and operators.
            </p>
          </div>

          <div>
            <h2 className="font-mono text-xs font-medium tracking-wide text-brand-50/60">
              Quick links
            </h2>
            <nav aria-label="Footer" className="mt-4 flex flex-col gap-1">
              {footerQuickLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex min-h-11 w-fit items-center rounded-control px-1 text-sm font-medium text-brand-50/80 outline-none transition-colors hover:text-clay-300 focus-visible:ring-3 focus-visible:ring-brand-50/80"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div className="flex flex-col gap-4">
            <h2 className="font-mono text-xs font-medium tracking-wide text-brand-50/60">
              Connect
            </h2>
            <a
              href="https://x.com"
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Follow ${env.appName} on X`}
              className="group flex min-h-11 w-fit items-center gap-3 rounded-control text-sm text-brand-50/80 transition-colors outline-none hover:text-clay-300 focus-visible:ring-3 focus-visible:ring-brand-50/80"
            >
              <span className="flex size-10 items-center justify-center rounded-control border border-brand-50/20 text-brand-50 transition-colors group-hover:border-clay-400 group-hover:text-clay-300">
                <XLogo className="size-4" />
              </span>
              <span className="font-medium">Follow WeCare on X</span>
            </a>
            <p className="max-w-xs text-xs leading-5 text-brand-50/65">
              Product updates and care coordination notes.
            </p>
          </div>
        </div>

        <div className="mt-8 rounded-panel border border-brand-50/15 bg-brand-900/50 p-5 text-xs leading-6 text-brand-50/70">
          <p>
            <span className="font-medium text-brand-50">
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

        <div className="mt-6 flex flex-col gap-2 text-xs text-brand-50/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 {env.appName}. All rights reserved.</p>
          <p>Care coordination, built with care.</p>
        </div>
      </div>
    </footer>
  );
}
