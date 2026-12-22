"use client";

import { motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CheckCircle2,
  HeartPulse,
  MessageCircle,
  Sparkles,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const careItems = [
  {
    icon: CheckCircle2,
    label: "Medication schedule",
    detail: "2 of 2 taken today",
  },
  {
    icon: CalendarCheck2,
    label: "Next appointment",
    detail: "Thursday, 10:30 AM",
  },
  {
    icon: MessageCircle,
    label: "Care team",
    detail: "3 new messages",
  },
];

export function Hero() {
  const shouldReduceMotion = useReducedMotion();

  const fadeUp = (delay: number) => ({
    initial: shouldReduceMotion ? false : { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6, delay, ease: "easeOut" as const },
  });

  return (
    <section className="relative isolate overflow-hidden">
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      >
        <div className="absolute -top-32 left-1/2 size-96 -translate-x-1/2 rounded-full bg-brand-200/40 blur-3xl dark:bg-brand-800/20" />
        <div className="absolute right-0 bottom-0 size-80 translate-x-1/4 translate-y-1/4 rounded-full bg-brand-100/60 blur-3xl dark:bg-brand-900/20" />
      </div>

      <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 py-20 sm:px-6 md:grid-cols-[1.05fr_0.95fr] md:items-center md:py-28">
        <div>
          <motion.span
            {...fadeUp(0)}
            className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-800 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-200"
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Care made simpler
          </motion.span>

          <motion.h1
            {...fadeUp(0.08)}
            className="mt-6 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl md:text-6xl"
          >
            Care that stays close to the people who matter.
          </motion.h1>

          <motion.p
            {...fadeUp(0.16)}
            className="mt-6 max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg"
          >
            WeCare brings appointments, medication reminders, and care team
            conversations into one calm, dependable space.
          </motion.p>

          <motion.div {...fadeUp(0.24)} className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/#get-started">
                Get started
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href="/#features">Explore features</Link>
            </Button>
          </motion.div>

          <motion.div
            {...fadeUp(0.32)}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-muted-foreground"
          >
            <span className="inline-flex items-center gap-2">
              <HeartPulse
                className="size-4 text-brand-600"
                aria-hidden="true"
              />
              Built for everyday care
            </span>
            <span>Private by design</span>
            <span>Works on every device</span>
          </motion.div>
        </div>

        <motion.div
          initial={
            shouldReduceMotion ? false : { opacity: 0, y: 28, scale: 0.98 }
          }
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2, ease: "easeOut" }}
        >
          <Card className="ml-auto max-w-md shadow-xl shadow-brand-900/5">
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <HeartPulse className="size-5" aria-hidden="true" />
                </div>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  Today
                </span>
              </div>
              <CardTitle className="mt-2 text-xl">Your care overview</CardTitle>
              <CardDescription>
                Everything important, right where you expect it.
              </CardDescription>
            </CardHeader>

            <CardContent className="flex flex-col gap-3">
              {careItems.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.label}
                    className="flex items-start gap-3 rounded-lg border border-border/70 bg-muted/40 p-3.5"
                  >
                    <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-background text-brand-600 shadow-xs">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{item.label}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {item.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </section>
  );
}
