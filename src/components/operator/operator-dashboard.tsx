"use client";

import { useCallback, useEffect, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { Settings, Stethoscope } from "lucide-react";

import { useAuth } from "@/components/auth/auth-provider";
import { RoleBadge, UserAvatar } from "@/components/layout/user-identity";
import { OperatorAnalyticsSection } from "@/components/operator/analytics-section";
import { OperatorQueueSection } from "@/components/operator/queue-section";
import { OperatorSlotsSection } from "@/components/operator/slots-section";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import { doctorsService } from "@/lib/api/services/doctors.service";

export function OperatorDashboard() {
  const { user } = useAuth();
  const [analyticsRefreshKey, setAnalyticsRefreshKey] = useState(0);
  const {
    execute: loadDoctorProfile,
    status: profileStatus,
    error: profileError,
  } = useApiAction(doctorsService.getMine);

  useEffect(() => {
    void loadDoctorProfile();
  }, [loadDoctorProfile]);

  const isCheckingProfile =
    profileStatus === "idle" || profileStatus === "loading";
  const isMissingDoctorProfile =
    profileStatus === "error" &&
    (profileError?.code === "NOT_FOUND" ||
      /doctor profile not found/i.test(profileError?.message ?? ""));

  const handleAppointmentUpdated = useCallback(() => {
    setAnalyticsRefreshKey((value) => value + 1);
  }, []);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Operator dashboard
          </h1>
          <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
            Manage your appointment queue, patient records, availability, and
            earnings from one clinical workspace.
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
            <Link href={"/operator/profile" as Route}>
              <Stethoscope className="size-4" aria-hidden="true" />
              Clinical profile
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href={"/profile" as Route}>
              <Settings className="size-4" aria-hidden="true" />
              Profile settings
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-8 flex flex-col gap-8">
        {isCheckingProfile ? (
          <section
            role="status"
            aria-live="polite"
            className="rounded-panel border border-border bg-card p-5 sm:p-6"
          >
            <div className="h-6 w-56 animate-pulse rounded-control bg-muted" />
            <div className="mt-3 h-4 w-full max-w-xl animate-pulse rounded-control bg-muted" />
            <span className="sr-only">Checking your clinical profile...</span>
          </section>
        ) : isMissingDoctorProfile ? (
          <section
            aria-labelledby="operator-profile-setup-heading"
            className="rounded-panel border border-border bg-card p-5 sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                <Stethoscope className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2
                  id="operator-profile-setup-heading"
                  className="text-lg font-semibold tracking-tight"
                >
                  Create your clinical profile first
                </h2>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
                  This operator account is not linked to a doctor profile in
                  WeCare-Server yet. Earnings, analytics, the appointment
                  queue, and availability slots require that profile before
                  they can load.
                </p>
                <Button asChild className="mt-4">
                  <Link href={"/operator/profile" as Route}>
                    <Stethoscope className="size-4" aria-hidden="true" />
                    Create clinical profile
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        ) : (
          <>
            <OperatorAnalyticsSection refreshKey={analyticsRefreshKey} />
            <OperatorQueueSection
              onAppointmentUpdated={handleAppointmentUpdated}
            />
            <OperatorSlotsSection />
          </>
        )}
      </div>
    </section>
  );
}
