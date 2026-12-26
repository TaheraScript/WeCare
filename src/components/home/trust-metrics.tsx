"use client";

import { useEffect } from "react";
import { RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import { departmentsService } from "@/lib/api/services/departments.service";
import { doctorsService } from "@/lib/api/services/doctors.service";
import { testimonialsService } from "@/lib/api/services/testimonials.service";

export function TrustMetrics() {
  const {
    execute: loadDoctors,
    status: doctorsStatus,
    data: doctors,
  } = useApiAction(doctorsService.list);
  const {
    execute: loadDepartments,
    status: departmentsStatus,
    data: departments,
  } = useApiAction(departmentsService.list);
  const {
    execute: loadTestimonials,
    status: testimonialsStatus,
    data: testimonialsData,
  } = useApiAction(testimonialsService.list);

  useEffect(() => {
    void loadDoctors({ verified: true, limit: 100 });
  }, [loadDoctors]);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  useEffect(() => {
    void loadTestimonials();
  }, [loadTestimonials]);

  const summary =
    testimonialsStatus === "success" ? testimonialsData?.summary : undefined;
  const doctorsCount =
    doctorsStatus === "success" && doctors
      ? doctors.length >= 100
        ? "100+"
        : String(doctors.length)
      : null;
  const departmentsCount =
    departmentsStatus === "success" && departments
      ? String(departments.length)
      : null;
  const consultationsCount = summary
    ? summary.totalConsultations.toLocaleString("en-US")
    : null;
  const satisfactionValue = summary
    ? summary.totalFeedback > 0 && summary.satisfactionRate !== null
      ? `${summary.satisfactionRate}%`
      : "New"
    : null;
  const hasError =
    doctorsStatus === "error" ||
    departmentsStatus === "error" ||
    testimonialsStatus === "error";

  const metrics = [
    {
      label: "Consultations",
      value: consultationsCount,
      failed: testimonialsStatus === "error",
      note: "Confirmed, in-progress, and completed appointments recorded by WeCare-Server.",
    },
    {
      label: "Patient satisfaction",
      value: satisfactionValue,
      failed: testimonialsStatus === "error",
      note: summary
        ? summary.totalFeedback > 0
          ? `Share of 4-5 star ratings across ${summary.totalFeedback} ${
              summary.totalFeedback === 1 ? "review" : "reviews"
            }.`
          : "Shown after patients rate completed visits."
        : "Computed from patient feedback stored by WeCare-Server.",
    },
    {
      label: "Verified specialists",
      value: doctorsCount,
      failed: doctorsStatus === "error",
      note: "Verified profiles in the live WeCare directory.",
    },
    {
      label: "Care departments",
      value: departmentsCount,
      failed: departmentsStatus === "error",
      note: "Active departments returned by the API.",
    },
  ];

  function retryMetrics() {
    void loadDoctors({ verified: true, limit: 100 });
    void loadDepartments();
    void loadTestimonials();
  }

  return (
    <section
      aria-labelledby="trust-metrics-heading"
      className="bg-background py-12 sm:py-16"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <h2 id="trust-metrics-heading" className="sr-only">
          WeCare trust metrics
        </h2>

        <div className="overflow-hidden rounded-panel border border-border bg-border">
          <dl className="grid gap-px sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((metric) => (
              <div
                key={metric.label}
                className="flex flex-col gap-2 bg-card px-5 py-6 sm:px-7 sm:py-7"
              >
                <dt className="text-sm font-medium text-muted-foreground">
                  {metric.label}
                </dt>
                <dd className="font-display text-4xl font-medium tracking-tight text-foreground sm:text-5xl">
                  {metric.value !== null ? (
                    metric.value
                  ) : metric.failed ? (
                    "N/A"
                  ) : (
                    <>
                      <span
                        className="inline-block h-10 w-24 animate-pulse rounded-control bg-muted align-middle"
                        aria-hidden="true"
                      />
                      <span className="sr-only">Loading metric</span>
                    </>
                  )}
                </dd>
                <p className="text-xs leading-5 text-muted-foreground">
                  {metric.note}
                </p>
              </div>
            ))}
          </dl>

          {hasError ? (
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-5 py-3 text-xs text-muted-foreground sm:px-7">
              <p>Some live metrics are temporarily unavailable.</p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={retryMetrics}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Retry
              </Button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
