"use client";

import { useCallback, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { Settings } from "lucide-react";

import { AdminAnalyticsSection } from "@/components/admin/analytics-section";
import { AdminApplicationsSection } from "@/components/admin/applications-section";
import { AdminTaxonomySection } from "@/components/admin/taxonomy-section";
import { AdminTransactionsSection } from "@/components/admin/transactions-section";
import { AdminUsersSection } from "@/components/admin/users-section";
import { useAuth } from "@/components/auth/auth-provider";
import { RoleBadge, UserAvatar } from "@/components/layout/user-identity";
import { Button } from "@/components/ui/button";

export function AdminDashboard() {
  const { user } = useAuth();
  const [statisticsRefreshKey, setStatisticsRefreshKey] = useState(0);

  const handleChanged = useCallback(() => {
    setStatisticsRefreshKey((value) => value + 1);
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Admin dashboard
          </h1>
          <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
            Oversee platform statistics, review specialist applications, manage
            accounts and the clinical catalog, and audit payment activity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 rounded-control border border-border bg-card px-3 py-2.5">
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
          <Button asChild variant="outline">
            <Link href={"/profile" as Route}>
              <Settings className="size-4" aria-hidden="true" />
              Profile settings
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-8">
        <AdminAnalyticsSection refreshKey={statisticsRefreshKey} />
        <AdminApplicationsSection onChanged={handleChanged} />
        <AdminUsersSection onChanged={handleChanged} />
        <AdminTaxonomySection onChanged={handleChanged} />
        <AdminTransactionsSection />
      </div>
    </section>
  );
}
