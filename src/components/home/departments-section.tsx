"use client";

import { useEffect } from "react";
import type { Route } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Baby,
  Bone,
  Brain,
  Building2,
  CircleAlert,
  HeartPulse,
  RotateCcw,
  Sparkles,
  Stethoscope,
  type LucideIcon,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import type { Department } from "@/lib/api/models";
import { departmentsService } from "@/lib/api/services/departments.service";
import { buildSpecialistSearchHref } from "@/lib/specialist-search";

function getDepartmentIcon(department: Department): LucideIcon {
  const label = (department.name ?? "").toLowerCase();

  if (label.includes("cardio") || label.includes("heart")) {
    return HeartPulse;
  }
  if (label.includes("neuro") || label.includes("brain")) {
    return Brain;
  }
  if (label.includes("pediat") || label.includes("child")) {
    return Baby;
  }
  if (label.includes("derma") || label.includes("skin")) {
    return Sparkles;
  }
  if (label.includes("ortho") || label.includes("bone")) {
    return Bone;
  }
  if (label.includes("general") || label.includes("medicine")) {
    return Stethoscope;
  }

  return Building2;
}

export function DepartmentsSection() {
  const {
    execute: loadDepartments,
    status,
    data: departments,
    error,
  } = useApiAction(departmentsService.list);

  useEffect(() => {
    void loadDepartments();
  }, [loadDepartments]);

  const isLoading = status === "idle" || status === "loading";
  const records = departments ?? [];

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

        {isLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-10 grid gap-px overflow-hidden rounded-panel border border-border bg-border sm:grid-cols-2 lg:grid-cols-3"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="h-52 bg-card p-5">
                <div className="size-10 animate-pulse rounded-control bg-muted" />
                <div className="mt-5 h-5 w-32 animate-pulse rounded-control bg-muted" />
                <div className="mt-3 h-4 w-full animate-pulse rounded-control bg-muted" />
              </div>
            ))}
            <span className="sr-only">Loading departments...</span>
          </div>
        ) : error && records.length === 0 ? (
          <div className="mt-10 max-w-xl">
            <Alert variant="destructive">
              <CircleAlert aria-hidden="true" />
              <AlertTitle>Unable to load departments</AlertTitle>
              <AlertDescription>
                {error.message || "Please try again in a moment."}
              </AlertDescription>
            </Alert>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => {
                void loadDepartments();
              }}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : records.length === 0 ? (
          <div className="mt-10 rounded-panel border border-dashed border-border bg-background px-5 py-12 text-center">
            <p className="font-medium">No departments are published yet.</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              Departments added in WeCare-Server will appear here for patients
              to browse.
            </p>
            <Button asChild variant="outline" className="mt-5">
              <Link href={"/specialists" as Route}>
                Browse all specialists
              </Link>
            </Button>
          </div>
        ) : (
          <ul className="mt-10 grid gap-px overflow-hidden rounded-panel border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {records.map((department, index) => {
              const Icon = getDepartmentIcon(department);
              const name = department.name?.trim() || "Department";

              return (
                <li key={department.id} className="bg-card">
                  <Link
                    href={buildSpecialistSearchHref({
                      department: name,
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
                        {name}
                      </h3>
                      <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                        {department.description?.trim() ||
                          "Explore verified specialists in this department."}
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
        )}
      </div>
    </section>
  );
}
