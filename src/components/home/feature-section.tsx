import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CalendarCheck2,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

const capabilities = [
  {
    index: "01",
    icon: CalendarCheck2,
    title: "A schedule that stays in view",
    description:
      "Appointments, reminders, and follow-ups sit on one readable timeline, so nothing depends on memory.",
  },
  {
    index: "02",
    icon: MessageCircle,
    title: "Messages with the right people",
    description:
      "Keep care team updates in context, with questions and answers attached to the visit or plan they belong to.",
  },
  {
    index: "03",
    icon: Activity,
    title: "A simple read on the day",
    description:
      "See what is done, what is next, and where to focus without tracking five separate tools.",
  },
  {
    index: "04",
    icon: ShieldCheck,
    title: "Private access, role aware",
    description:
      "Sign-in, profile, and role routes are guarded in the interface while WeCare-Server enforces every request.",
  },
];

export function FeatureSection() {
  return (
    <section
      id="features"
      className="bg-background py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
            The details that make care feel lighter.
          </h2>
          <p className="mt-5 max-w-md text-base leading-7 text-pretty text-muted-foreground">
            WeCare removes the small moments of friction between a person and
            their care: knowing what is next, finding the right specialist, and
            keeping the care team in step.
          </p>
          <Link
            href="/how-it-works"
            className="group mt-7 inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-semibold text-brand-800 underline-offset-4 transition-colors outline-none hover:text-clay-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring"
          >
            See how the care path works
            <ArrowRight
              className="size-4 transition-transform duration-200 ease-settle group-hover:translate-x-0.5"
              aria-hidden="true"
            />
          </Link>
        </div>

        <ol className="border-t border-border">
          {capabilities.map((item) => {
            const Icon = item.icon;

            return (
              <li
                key={item.index}
                className="border-b border-border py-7 sm:py-8"
              >
                <div className="grid grid-cols-[2.5rem_1fr] gap-x-4 sm:grid-cols-[3.5rem_1fr] sm:gap-x-6">
                  <span className="pt-1 font-mono text-xs font-medium text-clay-700">
                    {item.index}
                  </span>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-control border border-brand-200 bg-brand-50 text-brand-800">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        {item.title}
                      </h3>
                      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {item.description}
                      </p>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
