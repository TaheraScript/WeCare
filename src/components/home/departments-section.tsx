import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  HeartPulse,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import {
  MEDICAL_DEPARTMENTS,
  buildSpecialistSearchHref,
} from "@/lib/specialist-search";

const departmentIcons: Record<
  (typeof MEDICAL_DEPARTMENTS)[number]["slug"],
  LucideIcon
> = {
  cardiology: HeartPulse,
  neurology: Brain,
  pediatrics: Baby,
  dermatology: Sparkles,
  orthopedics: Bone,
  "general-medicine": Stethoscope,
};

export function DepartmentsSection() {
  return (
    <section
      id="departments"
      aria-labelledby="departments-heading"
      className="border-y border-border bg-card py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2
            id="departments-heading"
            className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl"
          >
            Medical departments
          </h2>
          <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
            Start with the care area that fits your needs, then browse verified
            specialists in that department.
          </p>
        </div>

        <ul className="mt-10 grid gap-px overflow-hidden rounded-panel border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
          {MEDICAL_DEPARTMENTS.map((department, index) => {
            const Icon = departmentIcons[department.slug];

            return (
              <li key={department.slug} className="bg-card">
                <Link
                  href={buildSpecialistSearchHref({
                    department: department.name,
                  })}
                  className="group flex h-full flex-col gap-4 p-5 outline-none transition-colors hover:bg-brand-50/60 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex size-10 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-mono text-xs text-muted-foreground">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-semibold tracking-tight">
                      {department.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                      {department.description}
                    </p>
                  </div>

                  <span className="mt-auto inline-flex items-center gap-2 text-sm font-medium text-brand-800 transition-colors group-hover:text-clay-700">
                    Find specialists
                    <ArrowRight
                      className="size-4 transition-transform duration-200 ease-settle group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
