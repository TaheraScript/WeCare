import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const roles = [
  {
    name: "Patients",
    description:
      "See appointments, reminders, and care team updates in one place.",
  },
  {
    name: "Doctors and operators",
    description:
      "Keep the schedule queue, specialist profiles, and handoffs aligned.",
  },
  {
    name: "Care administrators",
    description:
      "Oversee departments and access without losing the day-to-day view.",
  },
];

const steps = [
  {
    title: "Bring your care together",
    description:
      "Keep appointments, reminders, and conversations organized in one calm space instead of scattered notes.",
  },
  {
    title: "Stay in sync with your team",
    description:
      "Share updates and questions without chasing separate messages or trying to remember what changed.",
  },
  {
    title: "Feel confident every day",
    description:
      "Know what is next and what matters most, whenever you need to check in or prepare for a visit.",
  },
];

export function RoleBand() {
  return (
    <section aria-labelledby="audience-heading" className="border-b border-border bg-card">
      <h2 id="audience-heading" className="sr-only">
        Built for every care role
      </h2>
      <div className="mx-auto grid w-full max-w-7xl px-4 sm:px-6 md:grid-cols-3">
        {roles.map((role, index) => (
          <div
            key={role.name}
            className={cn(
              "flex flex-col gap-2 py-6 md:px-6",
              index > 0 && "border-t border-border md:border-t-0 md:border-l"
            )}
          >
            <h3 className="text-sm font-semibold tracking-tight">
              {role.name}
            </h3>
            <p className="text-sm leading-6 text-muted-foreground">
              {role.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function HowItWorksSection() {
  return (
    <section
      id="how-it-works"
      className="border-y border-brand-800 bg-brand-950 py-20 text-brand-50 sm:py-24 lg:py-28"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <h2 className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
              A calmer routine, in three clear steps.
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-brand-50/65">
              Start with what is happening today, then let WeCare keep the rest
              of the care plan within reach.
            </p>
          </div>

          <ol className="border-t border-brand-50/20">
            {steps.map((step, index) => (
              <li
                key={step.title}
                className="grid grid-cols-[3rem_1fr] gap-x-5 border-b border-brand-50/20 py-6 sm:grid-cols-[4rem_1fr] sm:py-7"
              >
                <span className="font-display text-2xl leading-none text-clay-400">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <h3 className="text-lg font-semibold tracking-tight text-brand-50">
                    {step.title}
                  </h3>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-brand-50/65">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section id="get-started" className="bg-secondary/50 py-16 sm:py-24">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-end lg:gap-16">
        <div>
          <h2 className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
            Make the next care step easier to see.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-pretty text-muted-foreground">
            Create a WeCare account as a patient or a doctor / operator, or
            sign in to return to your workspace.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link href="/register">
              Create your account
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
            <Link href="/login">
              <ShieldCheck className="size-4" aria-hidden="true" />
              Sign in to your workspace
            </Link>
          </Button>
          <p className="max-w-sm text-xs leading-5 text-muted-foreground">
            Public registration is available for Patient and Doctor / Operator
            accounts. Admin accounts are provisioned internally.
          </p>
        </div>
      </div>
    </section>
  );
}
