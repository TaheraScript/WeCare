"use client";

import type { Route } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ListChecks,
  Settings,
  ShieldCheck,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";
import { RoleBadge, UserAvatar } from "@/components/layout/user-identity";
import { Button } from "@/components/ui/button";
import type { UserRole } from "@/lib/api/models";

interface DashboardAction {
  title: string;
  description: string;
  href: Route;
  cta: string;
  icon: LucideIcon;
}

interface DashboardConfig {
  title: string;
  description: string;
  primaryAction: {
    label: string;
    description: string;
    href: Route;
  };
  actions: DashboardAction[];
}

const dashboardConfigs: Record<UserRole, DashboardConfig> = {
  patient: {
    title: "Your care, at a glance",
    description:
      "Track appointments, find the right specialist, and keep your profile current.",
    primaryAction: {
      label: "Find a specialist",
      description:
        "Browse verified specialists by department, location, and availability.",
      href: "/specialists",
    },
    actions: [
      {
        title: "My Appointments",
        description:
          "Review upcoming visits and keep track of your care schedule.",
        href: "/appointments",
        cta: "View appointments",
        icon: CalendarDays,
      },
      {
        title: "Find Specialists",
        description:
          "Browse verified specialists by department, location, and availability.",
        href: "/specialists",
        cta: "Find a specialist",
        icon: Stethoscope,
      },
      {
        title: "Profile Settings",
        description:
          "Keep your contact information and profile photo current.",
        href: "/profile",
        cta: "Open profile",
        icon: Settings,
      },
    ],
  },
  operator: {
    title: "Keep care moving smoothly",
    description:
      "Manage the schedule queue, coordinate specialists, and review care operations.",
    primaryAction: {
      label: "Open schedule queue",
      description:
        "Review appointment requests and manage the care team schedule.",
      href: "/schedule",
    },
    actions: [
      {
        title: "Schedule Queue",
        description:
          "Review appointment requests and manage the care team schedule.",
        href: "/schedule",
        cta: "Open queue",
        icon: ListChecks,
      },
      {
        title: "Find Specialists",
        description:
          "Browse verified specialists across departments and locations.",
        href: "/specialists",
        cta: "Browse specialists",
        icon: Stethoscope,
      },
      {
        title: "Profile Settings",
        description:
          "Keep your operator contact details and profile photo current.",
        href: "/profile",
        cta: "Open profile",
        icon: Settings,
      },
    ],
  },
  admin: {
    title: "Oversee the WeCare network",
    description:
      "Manage departments, specialist access, and platform-wide care operations.",
    primaryAction: {
      label: "Manage departments",
      description:
        "Review and organize clinics, departments, and service areas.",
      href: "/departments",
    },
    actions: [
      {
        title: "Clinics & Departments",
        description:
          "Review and organize clinics, departments, and service areas.",
        href: "/departments",
        cta: "Manage departments",
        icon: Building2,
      },
      {
        title: "Find Specialists",
        description:
          "Review specialist profiles, availability, and verification status.",
        href: "/specialists",
        cta: "Review specialists",
        icon: Stethoscope,
      },
      {
        title: "Profile Settings",
        description: "Manage your admin account details and profile photo.",
        href: "/profile",
        cta: "Open profile",
        icon: Settings,
      },
    ],
  },
};

export function RoleDashboard({ role }: { role: UserRole }) {
  const { user } = useAuth();
  const config = dashboardConfigs[role];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-8 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {config.title}
          </h1>
          <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
            {config.description}
          </p>
        </div>

        {user ? (
          <div className="flex flex-wrap items-center gap-3 rounded-control border border-border bg-card px-3 py-2.5">
            <UserAvatar user={user} className="size-10" />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{user.name}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.email}
              </p>
            </div>
            <RoleBadge role={user.role} />
          </div>
        ) : null}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-14">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight">
              Your workspace
            </h2>
            <span className="font-mono text-xs text-muted-foreground">
              {String(config.actions.length).padStart(2, "0")} areas
            </span>
          </div>

          <div className="mt-4 border-y border-border">
            {config.actions.map((action, index) => {
              const Icon = action.icon;

              return (
                <Link
                  key={action.title}
                  href={action.href}
                  className="group grid grid-cols-[2.5rem_1fr] items-start gap-4 border-b border-border px-1 py-5 transition-colors outline-none last:border-b-0 hover:bg-brand-50/50 focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring sm:grid-cols-[2.5rem_1fr_auto] sm:items-center sm:gap-5 sm:px-3"
                >
                  <span className="font-mono text-xs text-muted-foreground">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="flex items-start gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">
                        {action.title}
                      </h3>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {action.description}
                      </p>
                    </div>
                  </div>
                  <span className="hidden items-center gap-2 text-sm font-medium text-brand-800 transition-colors group-hover:text-clay-700 sm:inline-flex">
                    {action.cta}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>

        <aside className="flex flex-col gap-5">
          <div className="rounded-panel border border-border bg-card p-5">
            <h2 className="text-base font-semibold tracking-tight">
              Next best action
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {config.primaryAction.description}
            </p>
            <Button asChild className="mt-5 w-full">
              <Link href={config.primaryAction.href}>
                {config.primaryAction.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>

          <div className="rounded-panel border border-brand-800 bg-brand-950 p-5 text-brand-50">
            <ShieldCheck className="size-5 text-clay-400" aria-hidden="true" />
            <h2 className="mt-4 text-base font-semibold tracking-tight">
              Access note
            </h2>
            <p className="mt-2 text-sm leading-6 text-brand-50/70">
              Frontend guards keep routes and navigation clear for each role.
              WeCare-Server remains the final boundary for every request and
              action.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
