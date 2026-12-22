import type { ReactNode } from "react";
import Link from "next/link";
import {
  CalendarCheck2,
  HeartPulse,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { env } from "@/lib/env";

const highlights = [
  {
    icon: CalendarCheck2,
    label: "Appointments and reminders in one calm place",
  },
  {
    icon: ShieldCheck,
    label: "Private by design with secure authentication",
  },
  {
    icon: Sparkles,
    label: "Thoughtful tools for everyday care",
  },
];

interface AuthShellProps {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}

export function AuthShell({
  eyebrow,
  title,
  description,
  children,
}: AuthShellProps) {
  return (
    <section className="relative isolate overflow-hidden py-8 sm:py-12 lg:py-16">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-800/20" />
        <div className="absolute right-0 bottom-0 size-80 translate-x-1/4 translate-y-1/4 rounded-full bg-brand-100/60 blur-3xl dark:bg-brand-900/20" />
      </div>

      <div className="mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div className="grid overflow-hidden rounded-3xl border border-border/70 bg-card shadow-xl shadow-brand-900/5 lg:grid-cols-[0.92fr_1.08fr]">
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-linear-to-br from-brand-600 via-brand-700 to-brand-800 p-8 text-white lg:flex">
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
            >
              <div className="absolute -top-16 -right-16 size-56 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute -bottom-20 -left-20 size-64 rounded-full bg-brand-400/20 blur-3xl" />
            </div>

            <Link
              href="/"
              className="relative flex w-fit items-center gap-2.5 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-white/50"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-white/15 shadow-sm">
                <HeartPulse className="size-5" aria-hidden="true" />
              </span>
              <span className="text-xl font-semibold tracking-tight">
                {env.appName}
              </span>
            </Link>

            <div className="relative flex flex-col gap-6">
              <div>
                <p className="text-sm font-medium text-white/70">{eyebrow}</p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance">
                  Care that stays close, wherever you are.
                </h2>
                <p className="mt-4 text-sm leading-6 text-white/75">
                  Bring your appointments, care team conversations, and daily
                  reminders together in one dependable space.
                </p>
              </div>

              <ul className="flex flex-col gap-3 text-sm text-white/85">
                {highlights.map((highlight) => {
                  const Icon = highlight.icon;

                  return (
                    <li
                      key={highlight.label}
                      className="flex items-center gap-3"
                    >
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-white/10">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      {highlight.label}
                    </li>
                  );
                })}
              </ul>
            </div>

            <p className="relative text-xs text-white/60">
              Private by design. Built for everyday care.
            </p>
          </aside>

          <div className="flex flex-col justify-center p-6 sm:p-8 lg:p-10">
            <Link
              href="/"
              className="mb-6 flex w-fit items-center gap-2 rounded-lg outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:hidden"
            >
              <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
                <HeartPulse className="size-5" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                {env.appName}
              </span>
            </Link>

            <p className="text-sm font-medium text-brand-600">{eyebrow}</p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {description}
            </p>

            <div className="mt-6">{children}</div>
          </div>
        </div>
      </div>
    </section>
  );
}
