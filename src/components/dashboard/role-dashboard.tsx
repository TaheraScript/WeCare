"use client";

import type { Route } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ListChecks,
  Settings,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";
import { RoleBadge, UserAvatar } from "@/components/layout/user-identity";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { UserRole } from "@/lib/api/models";

interface DashboardCard {
  title: string;
  description: string;
  href: Route;
  cta: string;
  icon: LucideIcon;
}

interface DashboardConfig {
  eyebrow: string;
  title: string;
  description: string;
  cards: DashboardCard[];
}

const dashboardConfigs: Record<UserRole, DashboardConfig> = {
  patient: {
    eyebrow: "Patient dashboard",
    title: "Your care, at a glance",
    description:
      "Track appointments, find the right specialist, and keep your profile up to date.",
    cards: [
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
    eyebrow: "Operator dashboard",
    title: "Keep care moving smoothly",
    description:
      "Manage the schedule queue, coordinate specialists, and review care operations.",
    cards: [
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
    eyebrow: "Admin dashboard",
    title: "Oversee the WeCare network",
    description:
      "Manage departments, specialist access, and platform-wide care operations.",
    cards: [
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
        description:
          "Manage your admin account details and profile photo.",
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
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <p className="text-sm font-medium text-brand-600">{config.eyebrow}</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {config.title}
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
        {config.description}
      </p>

      {user ? (
        <div className="mt-6 inline-flex flex-wrap items-center gap-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
          <UserAvatar user={user} />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {user.email}
            </p>
          </div>
          <RoleBadge role={user.role} />
        </div>
      ) : null}

      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {config.cards.map((card) => {
          const Icon = card.icon;

          return (
            <Card
              key={card.title}
              className="h-full transition-shadow hover:shadow-md"
            >
              <CardHeader className="gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                  <Icon className="size-5" aria-hidden="true" />
                </div>
                <CardTitle className="text-lg">{card.title}</CardTitle>
                <CardDescription className="leading-6">
                  {card.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="mt-auto">
                <Button
                  asChild
                  variant="outline"
                  className="w-full justify-between"
                >
                  <Link href={card.href}>
                    {card.cta}
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <p className="mt-8 text-xs leading-5 text-muted-foreground">
        Frontend role checks keep navigation clear, while WeCare-Server remains
        the final authority for authorization and data access.
      </p>
    </section>
  );
}
