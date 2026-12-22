"use client";

import { useEffect } from "react";
import {
  BarChart3,
  CircleAlert,
  DollarSign,
  Receipt,
  RotateCcw,
  Star,
  TrendingUp,
} from "lucide-react";

import { formatPatientMoney } from "@/components/patient/patient-format";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import type { OperatorMonthlyAppointmentVolume } from "@/lib/api/models";
import { analyticsService } from "@/lib/api/services/analytics.service";

function formatMonthLabel(month: OperatorMonthlyAppointmentVolume): string {
  const parsed = new Date(Date.UTC(month.year, Math.max(0, month.month - 1), 1));

  if (Number.isNaN(parsed.getTime())) {
    return month.monthKey;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function getMonthTotal(month: OperatorMonthlyAppointmentVolume): number {
  return Number(month.totalAppointments ?? month.total ?? 0);
}

export function OperatorAnalyticsSection({
  refreshKey = 0,
}: {
  refreshKey?: number;
}) {
  const {
    execute: loadAnalytics,
    status,
    data: analytics,
    error,
  } = useApiAction(analyticsService.getOperator);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics, refreshKey]);

  const isInitialLoading =
    status === "idle" || (status === "loading" && !analytics);
  const isRefreshing = status === "loading" && Boolean(analytics);

  const monthly = analytics?.monthlyAppointmentVolume ?? [];
  const maxVolume = Math.max(...monthly.map(getMonthTotal), 0);
  const ratingsCount =
    analytics?.ratingsByDoctor.reduce(
      (total, rating) => total + Number(rating.ratingCount ?? 0),
      0
    ) ?? 0;
  const statusTotals = monthly.reduce(
    (totals, month) => ({
      pending: totals.pending + Number(month.pending ?? 0),
      confirmed: totals.confirmed + Number(month.confirmed ?? 0),
      inProgress: totals.inProgress + Number(month.inProgress ?? 0),
      completed: totals.completed + Number(month.completed ?? 0),
      cancelled: totals.cancelled + Number(month.cancelled ?? 0),
    }),
    { pending: 0, confirmed: 0, inProgress: 0, completed: 0, cancelled: 0 }
  );

  return (
    <section
      aria-labelledby="operator-analytics-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <TrendingUp className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="operator-analytics-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Earnings &amp; analytics
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Revenue, appointment volume, and patient ratings from
              WeCare-Server.
            </p>
          </div>
        </div>
        {isRefreshing ? (
          <span
            role="status"
            className="font-mono text-xs text-muted-foreground"
          >
            Refreshing...
          </span>
        ) : null}
      </div>

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-5"
        >
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-28 animate-pulse rounded-panel bg-muted"
              />
            ))}
          </div>
          <div className="h-56 animate-pulse rounded-panel bg-muted" />
          <span className="sr-only">Loading earnings and analytics...</span>
        </div>
      ) : error ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load analytics</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadAnalytics();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : analytics ? (
        <>
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {analytics.doctor.name?.trim() || "Specialist practice"}
              {analytics.doctor.specialization?.trim()
                ? ` · ${analytics.doctor.specialization}`
                : ""}
              {analytics.doctor.location?.trim()
                ? ` · ${analytics.doctor.location}`
                : ""}
            </p>
            <span className="font-mono text-xs text-muted-foreground">
              Updated {formatPatientDateValue(analytics.generatedAt)}
            </span>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <DollarSign className="size-4" aria-hidden="true" />
                Total earnings
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {formatPatientMoney(analytics.totalRevenue, "USD")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                From paid appointments
              </p>
            </div>
            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Receipt className="size-4" aria-hidden="true" />
                Paid transactions
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {analytics.paidTransactions}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Completed payments
              </p>
            </div>
            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <BarChart3 className="size-4" aria-hidden="true" />
                Total appointments
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {analytics.totalAppointments}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                Across recorded months
              </p>
            </div>
            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Star className="size-4" aria-hidden="true" />
                Average rating
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {analytics.averageRating > 0
                  ? `${analytics.averageRating.toFixed(1)} / 5`
                  : "Not rated yet"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {ratingsCount > 0
                  ? `${ratingsCount} rated ${
                      ratingsCount === 1 ? "visit" : "visits"
                    }`
                  : "No patient ratings yet"}
              </p>
            </div>
          </div>

          <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="rounded-panel border border-border bg-background p-4 sm:p-5">
              <h3 className="text-base font-semibold tracking-tight">
                Monthly appointment volume
              </h3>
              {monthly.length === 0 ? (
                <p className="mt-4 rounded-panel border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
                  No monthly appointment volume has been recorded yet.
                </p>
              ) : (
                <div className="mt-5 flex h-52 items-end gap-3 overflow-x-auto pb-1">
                  {monthly.map((month) => {
                    const total = getMonthTotal(month);
                    const label = formatMonthLabel(month);
                    const height =
                      maxVolume > 0
                        ? Math.max(total > 0 ? 6 : 0, Math.round((total / maxVolume) * 100))
                        : 0;

                    return (
                      <div
                        key={month.monthKey}
                        className="flex min-w-12 flex-1 flex-col items-center gap-2"
                      >
                        <span className="font-mono text-xs text-muted-foreground">
                          {total}
                        </span>
                        <div className="flex h-36 w-full max-w-10 items-end rounded-t-control bg-muted">
                          <div
                            className="w-full rounded-t-control bg-brand-600 transition-[height] duration-500 ease-settle"
                            style={{ height: `${height}%` }}
                            title={`${label}: ${total} ${
                              total === 1 ? "appointment" : "appointments"
                            }`}
                          />
                        </div>
                        <span className="font-mono text-[11px] text-muted-foreground">
                          {label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="rounded-panel border border-border bg-background p-4 sm:p-5">
              <h3 className="text-base font-semibold tracking-tight">
                Appointment status totals
              </h3>
              {monthly.length === 0 ? (
                <p className="mt-4 rounded-panel border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
                  Status totals will appear once appointments are recorded.
                </p>
              ) : (
                <ul className="mt-4 flex flex-col gap-3">
                  {[
                    {
                      label: "Pending",
                      value: statusTotals.pending,
                      styles: "border-clay-200 bg-clay-50 text-clay-800",
                    },
                    {
                      label: "Confirmed",
                      value: statusTotals.confirmed,
                      styles: "border-brand-200 bg-brand-50 text-brand-800",
                    },
                    {
                      label: "In progress",
                      value: statusTotals.inProgress,
                      styles: "border-brand-300 bg-brand-100 text-brand-900",
                    },
                    {
                      label: "Completed",
                      value: statusTotals.completed,
                      styles: "border-border bg-secondary text-secondary-foreground",
                    },
                    {
                      label: "Cancelled",
                      value: statusTotals.cancelled,
                      styles:
                        "border-destructive/30 bg-destructive/10 text-destructive",
                    },
                  ].map((item) => (
                    <li
                      key={item.label}
                      className="flex items-center justify-between gap-3 border-b border-border pb-3 last:border-b-0 last:pb-0"
                    >
                      <Badge variant="outline" className={item.styles}>
                        {item.label}
                      </Badge>
                      <span className="font-mono text-sm font-medium">
                        {item.value}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      ) : null}
    </section>
  );
}

function formatPatientDateValue(value: string | null | undefined): string {
  if (!value) {
    return "Not available";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
