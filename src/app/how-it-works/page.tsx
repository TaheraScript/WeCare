import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  CreditCard,
  Search,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "How It Works" };

const steps = [
  {
    title: "Find a doctor",
    description:
      "Search verified specialists by department, medical condition, location, or consultation fee.",
    icon: Search,
  },
  {
    title: "Pick a slot",
    description:
      "Choose an available in-person or online consultation slot. Overlapping and double bookings are prevented.",
    icon: CalendarCheck2,
  },
  {
    title: "Instant payment",
    description:
      "Complete a secure Stripe checkout. Payments are confirmed through signed webhooks and recorded against your booking.",
    icon: CreditCard,
  },
  {
    title: "Get consultation",
    description:
      "Join your visit, then review your consultation notes, digital prescriptions, and payment receipts in your dashboard.",
    icon: Stethoscope,
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <section className="border-b border-border bg-background">
        <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:py-24">
          <p className="font-mono text-xs font-medium text-muted-foreground">
            How WeCare works
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-5xl font-medium tracking-tight text-balance sm:text-6xl">
            From first search to follow-up in four clear steps.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            WeCare keeps specialists, schedules, payments, and care records in
            one dependable workflow for patients, doctors, and administrators.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-7xl px-4 py-14 sm:px-6">
        <ol className="grid gap-5 sm:grid-cols-2">
          {steps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="flex h-full flex-col rounded-panel border border-border bg-card p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="flex size-11 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <span className="font-display text-3xl text-clay-500">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h2 className="mt-4 text-xl font-semibold tracking-tight">
                  {step.title}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>

        <div className="mt-10 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link href="/specialists">
              Find a specialist
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link href="/ai-assistant">Ask the AI Health Assistant</Link>
          </Button>
        </div>
      </section>
    </>
  );
}
