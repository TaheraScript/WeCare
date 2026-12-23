"use client";

import { useEffect } from "react";
import type { Route } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CircleAlert,
  RotateCcw,
  Stethoscope,
} from "lucide-react";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import { departmentsService } from "@/lib/api/services/departments.service";
import { specialtiesService } from "@/lib/api/services/specialties.service";
import { buildSpecialistSearchHref } from "@/lib/specialist-search";

export function DepartmentsClient() {
  const {
    execute: loadDepartments,
    data: departments,
    status: deptStatus,
    error: deptError,
  } = useApiAction(departmentsService.list);
  const {
    execute: loadSpecialties,
    data: specialties,
    status: specStatus,
    error: specError,
  } = useApiAction(specialtiesService.list);

  useEffect(() => {
    void loadDepartments();
    void loadSpecialties();
  }, [loadDepartments, loadSpecialties]);

  const deptLoading = deptStatus === "idle" || deptStatus === "loading";
  const specLoading = specStatus === "idle" || specStatus === "loading";
  const departmentRecords = departments ?? [];
  const specialtyRecords = specialties ?? [];

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <h1 className="flex items-center gap-2.5 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          <Building2
            className="size-7 shrink-0 text-brand-700"
            aria-hidden="true"
          />
          Clinics &amp; departments
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
          Explore medical departments and specialties from WeCare-Server, then
          find verified specialists in each care area.
        </p>
      </div>

      {deptLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading departments...</span>
        </div>
      ) : deptError && departmentRecords.length === 0 ? (
        <div className="mt-8 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load departments</AlertTitle>
            <AlertDescription>
              {deptError.message || "Please try again in a moment."}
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
      ) : departmentRecords.length === 0 ? (
        <div className="mt-8 rounded-panel border border-dashed border-border bg-card px-5 py-12 text-center">
          <p className="font-medium">No departments are published yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Departments added in WeCare-Server will appear here for patients to
            browse.
          </p>
          <Button asChild variant="outline" className="mt-5">
            <Link href="/specialists">Browse all specialists</Link>
          </Button>
        </div>
      ) : (
        <>
          {deptError ? (
            <div className="mt-6">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Department refresh failed</AlertTitle>
                <AlertDescription>
                  {deptError.message || "Showing the last loaded departments."}
                </AlertDescription>
              </Alert>
            </div>
          ) : null}

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {departmentRecords.map((department) => (
              <article
                key={department.id}
                className="flex h-full flex-col gap-3 rounded-panel border border-border bg-card p-5"
              >
                <span className="flex size-10 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                  <Building2 className="size-5" aria-hidden="true" />
                </span>
                <h2 className="text-lg font-semibold tracking-tight">
                  {department.name?.trim() || "Department"}
                </h2>
                <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {department.description?.trim() ||
                    "No department description is available."}
                </p>
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="mt-auto w-fit"
                >
                  <Link
                    href={
                      buildSpecialistSearchHref({
                        department: department.name ?? undefined,
                      }) as Route
                    }
                  >
                    Find specialists
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </Button>
              </article>
            ))}
          </div>
        </>
      )}

      <div className="mt-12">
        <h2 className="flex items-center gap-2 text-xl font-semibold tracking-tight">
          <Stethoscope className="size-5 text-brand-700" aria-hidden="true" />
          Specialties
        </h2>
        <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
          Browse specialties from the live WeCare catalog and open the
          directory with that focus applied.
        </p>

        {specLoading ? (
          <div
            role="status"
            aria-live="polite"
            className="mt-4 flex flex-wrap gap-2"
          >
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="h-11 w-32 animate-pulse rounded-control bg-muted"
              />
            ))}
            <span className="sr-only">Loading specialties...</span>
          </div>
        ) : specError && specialtyRecords.length === 0 ? (
          <div className="mt-4 max-w-xl">
            <Alert variant="destructive">
              <CircleAlert aria-hidden="true" />
              <AlertTitle>Unable to load specialties</AlertTitle>
              <AlertDescription>
                {specError.message || "Please try again in a moment."}
              </AlertDescription>
            </Alert>
            <Button
              type="button"
              variant="outline"
              className="mt-4"
              onClick={() => {
                void loadSpecialties();
              }}
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Try again
            </Button>
          </div>
        ) : specialtyRecords.length === 0 ? (
          <p className="mt-4 rounded-panel border border-dashed border-border bg-card px-5 py-8 text-sm text-muted-foreground">
            No specialties are published yet.
          </p>
        ) : (
          <div className="mt-4 flex flex-wrap gap-2">
            {specialtyRecords.map((specialty) => (
              <Link
                key={specialty.id}
                href={
                  buildSpecialistSearchHref({
                    specialty: specialty.name ?? undefined,
                  }) as Route
                }
                className="inline-flex min-h-11 items-center rounded-control border border-border bg-card px-3.5 py-2 text-sm font-medium transition-colors outline-none hover:border-brand-300 hover:bg-brand-50 focus-visible:ring-3 focus-visible:ring-ring"
              >
                {specialty.name?.trim() || "Specialty"}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
