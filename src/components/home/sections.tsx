import { ArrowRight, HeartPulse, Sparkles } from "lucide-react";
import Link from "next/link";

import { Reveal } from "@/components/shared/reveal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
  {
    title: "Bring your care together",
    description:
      "Keep appointments, reminders, and conversations organized in one calm space.",
  },
  {
    title: "Stay in sync with your team",
    description:
      "Share updates and questions without chasing separate messages or notes.",
  },
  {
    title: "Feel confident every day",
    description:
      "Know what is next and what matters most, whenever you need to check in.",
  },
];

export function HowItWorksSection() {
  return (
    <section id="how-it-works" className="py-20 sm:py-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-medium text-brand-600">How it works</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            A calmer routine in three simple steps
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {steps.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.1}>
              <div className="flex flex-col gap-3">
                <span className="flex size-9 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-sm font-semibold text-brand-700 dark:border-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  {index + 1}
                </span>
                <h3 className="text-lg font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="text-sm leading-6 text-muted-foreground">
                  {step.description}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function CtaSection() {
  return (
    <section id="get-started" className="pb-20 sm:pb-24">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal>
          <Card className="overflow-hidden border-white/10 bg-linear-to-br from-brand-600 via-brand-700 to-brand-800 text-white shadow-xl shadow-brand-900/20">
            <CardContent className="flex flex-col items-center gap-6 px-6 py-12 text-center sm:px-12 sm:py-16">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium">
                <Sparkles className="size-3.5" aria-hidden="true" />
                Start with WeCare
              </span>
              <div className="max-w-2xl">
                <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Ready to make care feel more manageable?
                </h2>
                <p className="mt-4 text-base leading-7 text-pretty text-white/80">
                  Bring your appointments, reminders, and care team together in
                  a thoughtful workspace built for real life.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-3">
                <Button
                  asChild
                  size="lg"
                  className="bg-white text-brand-800 hover:bg-white/90"
                >
                  <Link href="/#features">
                    Explore features
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  size="lg"
                  variant="outline"
                  className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white"
                >
                  <a href="mailto:hello@wecare.app">
                    <HeartPulse className="size-4" aria-hidden="true" />
                    Talk to our team
                  </a>
                </Button>
              </div>
            </CardContent>
          </Card>
        </Reveal>
      </div>
    </section>
  );
}
