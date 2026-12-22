import type { ReactNode } from "react";
import Link from "next/link";

import { WeCareLogo } from "@/components/shared/wecare-logo";
import { env } from "@/lib/env";

const highlights = [
  "Appointments, reminders, and care updates in one calm place",
  "Private access with secure BetterAuth sessions",
  "Clear workspaces for patients, doctors, and operators",
];

interface AuthShellProps {
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <section className="relative isolate overflow-hidden bg-background py-8 sm:py-12 lg:py-16">
      <div
        className="bg-ledger-grid mask-fade-bottom pointer-events-none absolute inset-0 -z-10 opacity-35"
        aria-hidden="true"
      />

      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="grid overflow-hidden rounded-stage border border-border bg-card shadow-lift lg:grid-cols-[0.9fr_1.1fr]">
          <aside className="relative hidden flex-col justify-between border-r border-brand-800 bg-brand-950 p-10 text-brand-50 lg:flex">
            <Link
              href="/"
              className="flex w-fit items-center rounded-control outline-none focus-visible:ring-3 focus-visible:ring-brand-50/80"
            >
              <WeCareLogo tone="inverse" />
            </Link>

            <div className="flex flex-col gap-6">
              <h2 className="font-display text-4xl font-medium tracking-tight text-balance">
                One calm place for the next care step.
              </h2>
              <p className="max-w-sm text-sm leading-6 text-brand-50/65">
                Sign in to keep appointments, care team conversations, and
                everyday reminders close at hand.
              </p>

              <ul className="flex flex-col gap-4 border-t border-brand-50/15 pt-6 text-sm text-brand-50/80">
                {highlights.map((highlight, index) => (
                  <li
                    key={highlight}
                    className="grid grid-cols-[2rem_1fr] gap-x-3"
                  >
                    <span className="font-mono text-xs text-clay-400">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="leading-6">{highlight}</span>
                  </li>
                ))}
              </ul>
            </div>

            <p className="border-t border-brand-50/15 pt-5 text-xs text-brand-50/65">
              Private by design. Built for everyday care.
            </p>
          </aside>

          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-12">
            <Link
              href="/"
              className="mb-8 flex w-fit items-center rounded-control outline-none focus-visible:ring-3 focus-visible:ring-ring lg:hidden"
            >
              <WeCareLogo />
            </Link>

            <h1 className="font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              {title}
            </h1>
            <p className="mt-3 max-w-md text-sm leading-6 text-muted-foreground">
              {description}
            </p>

            <div className="mt-7">{children}</div>

            <p className="mt-8 border-t border-border pt-5 text-xs leading-5 text-muted-foreground">
              {env.appName} uses secure authentication and role-aware access.
              WeCare-Server remains the final boundary for your data.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
