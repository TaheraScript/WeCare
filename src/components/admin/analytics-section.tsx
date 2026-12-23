"use client";

import { useEffect } from "react";
import {
  BarChart3,
  CalendarCheck2,
  CircleAlert,
  DollarSign,
  Loader2,
  RotateCcw,
  Stethoscope,
  Users,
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
import { adminService } from "@/lib/api/services/admin.service";

function formatGeneratedAt(value: string): string {
  if (!value) {
    return "Not available";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(parsed);
}

export function AdminAnalyticsSection({
  refreshKey = 0,
}: {
  refreshKey?: number;
}) {
  const {
    execute: loadAnalytics,
    status,
    data: analytics,
    error,
  } = useApiAction(adminService.getAnalytics);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics, refreshKey]);

  const isInitialLoading =
    status === "idle" || (status === "loading" && !analytics);
  const isRefreshing = status === "loading" && Boolean(analytics);

  const topSpecialty = analytics?.topSpecialties[0] ?? null;
  const topSpecialties = analytics?.topSpecialties ?? [];
  const maxSpecialtyAppointments = Math.max(
    ...topSpecialties.map((item) => Number(item.appointmentCount ?? 0)),
    0
  );
  const roleCounts = analytics?.users?.byRole;

  return (
    <section
      aria-labelledby="admin-analytics-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <BarChart3 className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-analytics-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Global statistics
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Revenue, account activity, appointment volume, and leading
              specialties across WeCare.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void loadAnalytics();
          }}
          disabled={status === "loading"}
        >
          {isRefreshing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCcw className="size-4" aria-hidden="true" />
          )}
          {isRefreshing ? "Refreshing..." : "Refresh statistics"}
        </Button>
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
          <div className="h-52 animate-pulse rounded-panel bg-muted" />
          <span className="sr-only">Loading global statistics...</span>
        </div>
      ) : error && !analytics ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load global statistics</AlertTitle>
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
          {error ? (
            <div className="mt-5">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Statistics refresh failed</AlertTitle>
                <AlertDescription>
                  {error.message || "Showing the last loaded statistics."}
                </AlertDescription>
              </Alert>
            </div>
          ) : null}

          <p className="mt-4 font-mono text-xs text-muted-foreground">
            Generated {formatGeneratedAt(analytics.generatedAt)}
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <DollarSign className="size-4" aria-hidden="true" />
                Total revenue
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {formatPatientMoney(analytics.totalRevenue, "USD")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                From {analytics.paidTransactions} paid{" "}
                {analytics.paidTransactions === 1
                  ? "transaction"
                  : "transactions"}
              </p>
            </div>

            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Users className="size-4" aria-hidden="true" />
                Total users
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {analytics.totalUsers}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {analytics.activeUsers} active · {analytics.suspendedUsers}{" "}
                suspended
              </p>
            </div>

            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <CalendarCheck2 className="size-4" aria-hidden="true" />
                Active appointments
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-tight">
                {analytics.activeAppointments}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {analytics.totalAppointments} total ·{" "}
                {analytics.completedAppointments} completed ·{" "}
                {analytics.cancelledAppointments} cancelled
              </p>
            </div>

            <div className="rounded-panel border border-border bg-background p-4">
              <p className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Stethoscope className="size-4" aria-hidden="true" />
                Top specialty
              </p>
              <p className="mt-2 truncate text-2xl font-semibold tracking-tight">
                {topSpecialty?.specialty || "No data yet"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {topSpecialty
                  ? `${topSpecialty.appointmentCount} appointments · ${topSpecialty.doctorCount} ${
                      topSpecialty.doctorCount === 1
                        ? "specialist"
                        : "specialists"
                    }`
                  : "Appointments by specialty will appear here"}
              </p>
            </div>
          </div>

          {roleCounts ? (
            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">
                Accounts by role:
              </span>
              <Badge variant="secondary">
                Patients {roleCounts.patient}
              </Badge>
              <Badge variant="secondary">
                Operators {roleCounts.operator}
              </Badge>
              <Badge variant="secondary">
                Admins {roleCounts.admin}
              </Badge>
            </div>
          ) : null}

          <div className="mt-5 rounded-panel border border-border bg-background p-4 sm:p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold tracking-tight">
                Top specialties
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {topSpecialties.length}
              </span>
            </div>

            {topSpecialties.length === 0 ? (
              <p className="mt-3 rounded-panel border border-dashed border-border px-4 py-8 text-sm text-muted-foreground">
                No specialty activity has been recorded yet.
              </p>
            ) : (
              <ol className="mt-4 flex flex-col gap-4">
                {topSpecialties.map((item, index) => {
                  const width =
                    maxSpecialtyAppointments > 0
                      ? Math.max(
                          item.appointmentCount > 0 ? 4 : 0,
                          Math.round(
                            (item.appointmentCount /
                              maxSpecialtyAppointments) *
                              100
                          )
                        )
                      : 0;

                  return (
                    <li key={item.specialty} className="grid gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <p className="flex items-center gap-2 font-medium">
                          <span className="font-mono text-xs text-muted-foreground">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          {item.specialty}
                        </p>
                        <span className="font-mono text-xs text-muted-foreground">
                          {item.appointmentCount}{" "}
                          {item.appointmentCount === 1
                            ? "appointment"
                            : "appointments"}{" "}
                          · {item.doctorCount}{" "}
                          {item.doctorCount === 1
                            ? "specialist"
                            : "specialists"}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-brand-600"
                          style={{ width: `${width}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </div>
        </>
      ) : null}
    </section>
  );
}
