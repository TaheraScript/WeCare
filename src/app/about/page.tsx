import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  HeartPulse,
  LockKeyhole,
  MapPin,
  ShieldCheck,
  Target,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

import { WeCareLogo } from "@/components/shared/wecare-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About WeCare",
  description:
    "WeCare's vision, mission, advisory structure, partner center approach, and clinical standards.",
};

const advisoryAreas = [
  {
    title: "Clinical safety and emergency awareness",
    description:
      "Reviewing how guidance stays educational, recognizes warning signs, and points people to local emergency services.",
  },
  {
    title: "Patient experience and accessibility",
    description:
      "Keeping search, forms, dashboards, and support paths clear and usable across devices and abilities.",
  },
  {
    title: "Care operations and specialist verification",
    description:
      "Shaping the workflow for verifying specialist profiles before they are shown as verified in search.",
  },
  {
    title: "Privacy and role-based access",
    description:
      "Reviewing how account data, profile settings, and role routes stay protected at the API boundary.",
  },
];

const advisoryTeam = [
  {
    name: "Dr. Farhana Rahman",
    role: "Cardiology Advisor",
    focus: "Preventive cardiology and heart-failure care pathways",
  },
  {
    name: "Dr. Imran Hossain",
    role: "Neurology Advisor",
    focus: "Stroke awareness, headache, and neurological triage guidance",
  },
  {
    name: "Dr. Nusrat Jahan",
    role: "Pediatrics Advisor",
    focus: "Child and adolescent care, fever safety, and family guidance",
  },
  {
    name: "Dr. Tanvir Ahmed",
    role: "Dermatology Advisor",
    focus: "Skin cancer awareness and chronic skin condition management",
  },
  {
    name: "Dr. Sadia Karim",
    role: "Orthopedics Advisor",
    focus: "Injury prevention, joint health, and rehabilitation standards",
  },
  {
    name: "Dr. Rafiq Chowdhury",
    role: "General Medicine Advisor",
    focus: "Coordinated primary care and chronic disease follow-up",
  },
];

const partnerCenters = [
  {
    name: "WeCare Heart & Vascular Center",
    location: "Dhaka",
    departments: "Cardiology and General Medicine",
    description:
      "Coordinates cardiac screening, specialist consultations, and follow-up care for patients with heart-related concerns.",
  },
  {
    name: "WeCare Neuro & Stroke Care Center",
    location: "Dhaka",
    departments: "Neurology and General Medicine",
    description:
      "Supports neurology consultations, headache and stroke-risk assessment, and coordinated referral pathways.",
  },
  {
    name: "WeCare Children's & Family Center",
    location: "Chattogram",
    departments: "Pediatrics, Dermatology, and General Medicine",
    description:
      "Provides family-focused pediatric consultations alongside dermatology and general medicine services.",
  },
];

const partnerRequirements = [
  "A verified facility record before any center is published",
  "A named care contact for patient and support coordination",
  "A clear escalation pathway for urgent medical concerns",
  "Department and specialist records that match the public directory",
];

interface Standard {
  icon: LucideIcon;
  title: string;
  description: string;
}

const clinicalStandards: Standard[] = [
  {
    icon: BadgeCheck,
    title: "Verified profiles only",
    description:
      "Specialist search distinguishes verified profiles from pending or rejected records. Verification status comes from WeCare-Server.",
  },
  {
    icon: HeartPulse,
    title: "Emergency-aware guidance",
    description:
      "WeCare does not diagnose, prescribe, or provide emergency treatment. Guidance directs people to local emergency services when warning signs suggest urgent risk.",
  },
  {
    icon: ShieldCheck,
    title: "Role-aware authorization",
    description:
      "Patient, Doctor / Operator, and Admin routes are guarded in the interface, while WeCare-Server remains the final authorization boundary.",
  },
  {
    icon: LockKeyhole,
    title: "Private account access",
    description:
      "Accounts use BetterAuth sessions, and profile data is only accessed through authenticated API endpoints.",
  },
  {
    icon: ClipboardCheck,
    title: "Accountable records",
    description:
      "Appointments, prescriptions, payments, and support requests are recorded and retrieved through authenticated WeCare-Server APIs.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-border bg-background">
        <div
          className="bg-ledger-grid mask-fade-bottom pointer-events-none absolute inset-0 -z-10 opacity-45"
          aria-hidden="true"
        />
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-center lg:gap-16 lg:py-24">
          <div className="max-w-2xl">
            <h1 className="font-display text-5xl font-medium tracking-tight text-balance text-foreground sm:text-6xl">
              Care, with a clearer point of view.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-pretty text-muted-foreground sm:text-lg sm:leading-8">
              WeCare is built around a simple idea: people should be able to
              find trusted care and understand the next step without fighting
              scattered information.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/contact">
                  Contact the team
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/register">Create an account</Link>
              </Button>
            </div>
          </div>

          <aside className="rounded-stage border border-brand-800 bg-brand-950 p-6 text-brand-50 shadow-lift sm:p-8">
            <WeCareLogo tone="inverse" />
            <p className="mt-8 font-display text-3xl leading-tight tracking-tight text-balance">
              Care coordination should feel clear before it feels clever.
            </p>
            <ul className="mt-7 grid gap-3 border-t border-brand-50/15 pt-6 text-sm text-brand-50/80">
              <li className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-clay-400"
                  aria-hidden="true"
                />
                Verified specialist profiles from the live directory
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-clay-400"
                  aria-hidden="true"
                />
                Role-aware workspaces for patients, operators, and admins
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 size-4 shrink-0 text-clay-400"
                  aria-hidden="true"
                />
                Emergency-aware guidance that does not replace local services
              </li>
            </ul>
          </aside>
        </div>
      </section>

      <section
        aria-labelledby="vision-mission-heading"
        className="bg-background py-16 sm:py-24"
      >
        <h2 id="vision-mission-heading" className="sr-only">
          Vision and mission
        </h2>
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="grid overflow-hidden rounded-panel border border-border md:grid-cols-2">
            <article className="bg-card p-6 sm:p-8">
              <Compass className="size-6 text-brand-700" aria-hidden="true" />
              <h3 className="mt-5 font-display text-3xl font-medium tracking-tight sm:text-4xl">
                Vision
              </h3>
              <p className="mt-4 max-w-md text-base leading-7 text-pretty text-muted-foreground">
                A care experience where every patient, doctor or operator, and
                administrator can see what matters next and trust the path to
                get there.
              </p>
            </article>

            <article className="border-t border-border bg-brand-950 p-6 text-brand-50 sm:p-8 md:border-t-0 md:border-l">
              <Target
                className="size-6 text-clay-400"
                aria-hidden="true"
              />
              <h3 className="mt-5 font-display text-3xl font-medium tracking-tight sm:text-4xl">
                Mission
              </h3>
              <p className="mt-4 max-w-md text-base leading-7 text-pretty text-brand-50/75">
                Make everyday care coordination clearer by connecting verified
                specialist discovery, appointment workflows, profile
                management, and role-aware access in one dependable workspace.
              </p>
            </article>
          </div>
        </div>
      </section>

      <section
        id="advisory-team"
        aria-labelledby="advisory-heading"
        className="border-y border-border bg-card py-16 sm:py-24"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <UsersRound
              className="size-6 text-brand-700"
              aria-hidden="true"
            />
            <h2
              id="advisory-heading"
              className="mt-4 font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl"
            >
              Advisory team
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">
              WeCare&apos;s clinical advisory team reviews care guidance,
              specialist verification standards, and patient-safety practices
              across the platform&apos;s core specialties.
            </p>
            <ul className="mt-6 grid gap-4 border-t border-border pt-6">
              {advisoryAreas.map((area) => (
                <li key={area.title} className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-brand-700"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-sm font-medium">{area.title}</p>
                    <p className="mt-0.5 text-sm leading-6 text-muted-foreground">
                      {area.description}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-tight">
              Healthcare advisory team
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {advisoryTeam.map((advisor) => {
                const initials = advisor.name
                  .replace(/^Dr\.\s*/i, "")
                  .split(/\s+/)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase();

                return (
                  <article
                    key={advisor.name}
                    className="rounded-panel border border-border bg-background p-4"
                  >
                    <div className="flex items-start gap-3">
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-brand-200 bg-brand-50 text-sm font-semibold text-brand-800">
                        {initials}
                      </span>
                      <div className="min-w-0">
                        <h4 className="text-sm font-semibold tracking-tight">
                          {advisor.name}
                        </h4>
                        <p className="mt-0.5 text-xs font-medium text-brand-800">
                          {advisor.role}
                        </p>
                      </div>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-muted-foreground">
                      {advisor.focus}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section
        id="partner-centers"
        aria-labelledby="partners-heading"
        className="bg-background py-16 sm:py-24"
      >
        <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <Building2 className="size-6 text-brand-700" aria-hidden="true" />
            <h2
              id="partners-heading"
              className="mt-4 font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl"
            >
              Partner centers
            </h2>
            <p className="mt-4 max-w-md text-base leading-7 text-muted-foreground">
              WeCare works with accredited partner medical centers to connect
              patients with verified specialists, diagnostic support, and
              coordinated follow-up care.
            </p>
            <ul className="mt-6 grid gap-3 border-t border-border pt-6 text-sm">
              {partnerRequirements.map((requirement) => (
                <li key={requirement} className="flex items-start gap-3">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-brand-700"
                    aria-hidden="true"
                  />
                  <span className="leading-6 text-muted-foreground">
                    {requirement}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4">
            {partnerCenters.map((center) => (
              <article
                key={center.name}
                className="rounded-panel border border-border bg-card p-5 sm:p-6"
              >
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                    <Building2 className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-semibold tracking-tight">
                        {center.name}
                      </h3>
                      <Badge
                        variant="outline"
                        className="border-brand-200 bg-brand-50 text-brand-800"
                      >
                        <MapPin className="size-3.5" aria-hidden="true" />
                        {center.location}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs font-medium text-muted-foreground">
                      {center.departments}
                    </p>
                    <p className="mt-2.5 text-sm leading-6 text-muted-foreground">
                      {center.description}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section
        id="clinical-standards"
        aria-labelledby="standards-heading"
        className="border-y border-border bg-card py-16 sm:py-24"
      >
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <h2
              id="standards-heading"
              className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl"
            >
              Clinical standards
            </h2>
            <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
              How WeCare approaches safe, clear, and responsible care
              coordination.
            </p>
          </div>

          <ol className="mt-8 border-t border-border">
            {clinicalStandards.map((standard, index) => {
              const Icon = standard.icon;

              return (
                <li
                  key={standard.title}
                  className="grid grid-cols-[2.5rem_1fr] gap-x-4 border-b border-border py-6 sm:grid-cols-[3.5rem_1fr] sm:gap-x-6"
                >
                  <span className="pt-1 font-mono text-xs font-medium text-clay-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex items-start gap-4">
                    <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-control border border-brand-200 bg-brand-50 text-brand-800">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">
                        {standard.title}
                      </h3>
                      <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                        {standard.description}
                      </p>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </>
  );
}
