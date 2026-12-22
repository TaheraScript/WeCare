"use client";

import { useEffect } from "react";
import type { Route } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Stethoscope } from "lucide-react";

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
  } = useApiAction(specialtiesService.list);

  useEffect(() => {
    void loadDepartments();
    void loadSpecialties();
  }, [loadDepartments, loadSpecialties]);

  const isLoading =
    deptStatus === "idle" ||
    deptStatus === "loading" ||
    specStatus === "idle" ||
    specStatus === "loading";

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <p className="font-mono text-xs font-medium text-muted-foreground">
          Clinics &amp; Departments
        </p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Browse care departments
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          Explore medical departments and specialties, then find verified
          specialists in each care area.
        </p>
      </div>

      {deptError ? (
        <p className="mt-6 text-sm text-destructive">{deptError.message}</p>
      ) : null}

      {isLoading ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-40 animate-pulse rounded-panel bg-muted" />
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(departments ?? []).map((department) => (
            <article
              key={department.id}
              className="flex flex-col gap-3 rounded-panel border border-border bg-card p-5"
            >
              <span className="flex size-10 items-center justify-center rounded-control border border-border bg-background text-brand-700">
                <Building2 className="size-5" aria-hidden="true" />
              </span>
              <h2 className="text-lg font-semibold tracking-tight">
                {department.name ?? "Department"}
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">
                {department.description || "Specialist care for this department."}
              </p>
              <Button asChild variant="outline" size="sm" className="mt-auto w-fit">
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
      )}

      <div className="mt-12">
        <h2 className="flex items-center gap-2 font-display text-2xl font-medium tracking-tight">
          <Stethoscope className="size-5 text-brand-700" aria-hidden="true" />
          Specialties
        </h2>
        <div className="mt-4 flex flex-wrap gap-2">
          {(specialties ?? []).map((specialty) => (
            <Link
              key={specialty.id}
              href={
                buildSpecialistSearchHref({
                  specialty: specialty.name ?? undefined,
                }) as Route
              }
              className="rounded-control border border-border bg-card px-3 py-2 text-sm font-medium transition-colors hover:border-brand-300 hover:bg-brand-50"
            >
              {specialty.name ?? "Specialty"}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
