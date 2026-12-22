import {
  Activity,
  CalendarCheck2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

import { Reveal } from "@/components/shared/reveal";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const features = [
  {
    icon: CalendarCheck2,
    title: "Smarter scheduling",
    description:
      "Book visits, track upcoming appointments, and receive reminders that keep the day on track.",
  },
  {
    icon: MessageCircle,
    title: "Care team messaging",
    description:
      "Keep questions, updates, and follow-ups in one shared thread with the people supporting you.",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description:
      "Your health information stays protected with authentication and thoughtful data handling.",
  },
  {
    icon: Activity,
    title: "Clear health insights",
    description:
      "See medication progress and daily care activity at a glance, without the clutter.",
  },
];

export function FeatureSection() {
  return (
    <section
      id="features"
      className="border-y border-border/60 bg-muted/30 py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <Reveal className="mx-auto max-w-2xl text-center">
          <p className="text-sm font-medium text-brand-600">Built around you</p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            One place for the details of everyday care
          </h2>
          <p className="mt-4 text-base leading-7 text-pretty text-muted-foreground">
            Simple tools that reduce friction and keep patients, families, and
            care teams moving together.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <Reveal key={feature.title} delay={index * 0.08}>
                <Card className="h-full transition-shadow hover:shadow-md">
                  <CardHeader className="gap-3">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                      <Icon className="size-5" aria-hidden="true" />
                    </div>
                    <CardTitle className="text-lg">{feature.title}</CardTitle>
                    <CardDescription className="leading-6">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
