"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Check,
  MessageCircle,
  Pill,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const EASE_SETTLE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const careBoardRows = [
  {
    time: "08:00",
    title: "Medication check-in",
    detail: "Morning dose confirmed",
    status: "Done",
    tone: "done",
    icon: Pill,
  },
  {
    time: "10:30",
    title: "Dr. Patel · Cardiology",
    detail: "Follow-up visit · Room 4B",
    status: "Next",
    tone: "next",
    icon: Stethoscope,
  },
  {
    time: "14:00",
    title: "Care team update",
    detail: "2 new messages from nursing",
    status: "Open",
    tone: "open",
    icon: MessageCircle,
  },
] as const;

const statusStyles: Record<(typeof careBoardRows)[number]["tone"], string> = {
  done: "border-brand-200 bg-brand-50 text-brand-800",
  next: "border-clay-200 bg-clay-50 text-clay-800",
  open: "border-border bg-background text-muted-foreground",
};

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const entrance = (delay: number) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.55, delay, ease: EASE_SETTLE },
  });

  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-background">
      <div
        className="bg-ledger-grid mask-fade-bottom pointer-events-none absolute inset-0 -z-10 opacity-60"
        aria-hidden="true"
      />

      <div className="mx-auto grid w-full max-w-7xl gap-12 px-4 pt-14 pb-16 sm:px-6 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:items-center lg:gap-16 lg:pt-24 lg:pb-24">
        <div className="max-w-2xl">
          <motion.h1
            {...entrance(0)}
            className="font-display text-5xl font-medium tracking-tight text-balance text-foreground sm:text-6xl lg:text-7xl"
          >
            Care that keeps up with life.
          </motion.h1>

          <motion.p
            {...entrance(0.08)}
            className="mt-6 max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg sm:leading-8"
          >
            WeCare keeps appointments, medication reminders, and care team
            conversations in one clear place, so the next step is always easy
            to find.
          </motion.p>

          <motion.div
            {...entrance(0.16)}
            className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-4 sm:gap-x-5"
          >
            <Button asChild size="lg">
              <Link href="/register">
                Create your account
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Link
              href="/login"
              className="group inline-flex min-h-11 items-center gap-2 rounded-control px-2 text-sm font-semibold text-brand-800 underline-offset-4 transition-colors outline-none hover:text-clay-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring"
            >
              I already have an account
              <ArrowRight
                className="size-4 transition-transform duration-200 ease-settle group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </motion.div>

          <motion.div
            {...entrance(0.24)}
            className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-border pt-5 text-xs font-medium text-muted-foreground"
          >
            <span className="inline-flex items-center gap-2">
              <Check className="size-3.5 text-brand-700" aria-hidden="true" />
              For patients
            </span>
            <span className="inline-flex items-center gap-2">
              <Check className="size-3.5 text-brand-700" aria-hidden="true" />
              For doctors and operators
            </span>
            <span className="inline-flex items-center gap-2">
              <Check className="size-3.5 text-brand-700" aria-hidden="true" />
              For care administrators
            </span>
          </motion.div>
        </div>

        <motion.aside
          aria-label="Preview of a daily WeCare care board"
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 22, scale: 0.99 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.65, delay: 0.12, ease: EASE_SETTLE }}
          className="w-full lg:justify-self-end"
        >
          <div className="overflow-hidden rounded-stage border border-brand-900/15 bg-card shadow-lift">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <span className="flex size-10 items-center justify-center rounded-control bg-brand-900 text-brand-50">
                  <CalendarDays className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-mono text-xs leading-4 text-muted-foreground">
                    Care board · preview
                  </p>
                  <p className="text-sm font-semibold">
                    Thursday, 22 December
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-2 rounded-control border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-800">
                <span
                  className="size-1.5 rounded-full bg-clay-500"
                  aria-hidden="true"
                />
                On track
              </span>
            </div>

            <ul className="divide-y divide-border">
              {careBoardRows.map((row) => {
                const Icon = row.icon;

                return (
                  <li
                    key={row.title}
                    className="grid grid-cols-[3.25rem_1fr_auto] items-start gap-3 px-5 py-4 sm:gap-4 sm:px-6"
                  >
                    <span className="pt-1 font-mono text-xs text-muted-foreground">
                      {row.time}
                    </span>
                    <div className="flex min-w-0 items-start gap-3">
                      <span className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">{row.title}</p>
                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                          {row.detail}
                        </p>
                      </div>
                    </div>
                    <span
                      className={cn(
                        "mt-1 inline-flex rounded-control border px-2 py-0.5 text-xs font-medium",
                        statusStyles[row.tone]
                      )}
                    >
                      {row.status}
                    </span>
                  </li>
                );
              })}
            </ul>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-secondary/60 px-5 py-3.5 sm:px-6">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span
                  className="size-2 rounded-full bg-brand-600"
                  aria-hidden="true"
                />
                Care team synced 2 minutes ago
              </div>
              <span className="font-mono text-xs text-muted-foreground">
                3 items today
              </span>
            </div>
          </div>
        </motion.aside>
      </div>
    </section>
  );
}
