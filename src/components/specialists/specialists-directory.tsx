"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  CircleAlert,
  RotateCcw,
  Search,
  X,
} from "lucide-react";

import { DoctorCard } from "@/components/specialists/doctor-card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApiAction } from "@/hooks/use-api-action";
import { doctorsService } from "@/lib/api/services/doctors.service";
import {
  MEDICAL_DEPARTMENTS,
  buildSpecialistSearchHref,
} from "@/lib/specialist-search";

export function SpecialistsDirectorySkeleton() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="h-9 w-64 animate-pulse rounded-control bg-muted" />
      <div className="mt-3 h-5 w-96 max-w-full animate-pulse rounded-control bg-muted" />
      <div className="mt-6 h-28 w-full animate-pulse rounded-panel bg-muted" />
      <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-panel bg-muted"
          />
        ))}
      </div>
      <span className="sr-only">Loading specialists...</span>
    </section>
  );
}

export function SpecialistsDirectory() {
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const specialtyParam = searchParams.get("specialty") ?? "all";
  const locationParam = searchParams.get("location") ?? "";

  return (
    <SpecialistsDirectoryContent
      key={queryString}
      initialSpecialty={specialtyParam}
      initialLocation={locationParam}
    />
  );
}

function SpecialistsDirectoryContent({
  initialSpecialty,
  initialLocation,
}: {
  initialSpecialty: string;
  initialLocation: string;
}) {
  const router = useRouter();
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [city, setCity] = useState(initialLocation);

  const {
    execute: loadDoctors,
    status,
    data: doctors,
    error,
  } = useApiAction(doctorsService.list);

  const activeSpecialty =
    initialSpecialty.toLowerCase() === "all" ? undefined : initialSpecialty;
  const activeLocation = initialLocation.trim() || undefined;
  const hasFilters = Boolean(activeSpecialty || activeLocation);
  const isLoading = status === "idle" || status === "loading";

  useEffect(() => {
    void loadDoctors({
      specialty: activeSpecialty,
      location: activeLocation,
      verified: true,
      limit: 50,
    });
  }, [loadDoctors, activeSpecialty, activeLocation]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(
      buildSpecialistSearchHref({
        specialty,
        location: city,
      })
    );
  }

  function clearFilters() {
    router.push(buildSpecialistSearchHref());
  }

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="border-b border-border pb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
          Find specialists
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-pretty text-muted-foreground">
          Search verified WeCare specialists by specialty and city using the
          live directory.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        noValidate
        className="mt-6 rounded-panel border border-border bg-card p-4 sm:p-5"
      >
        <div className="grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
          <div className="grid gap-2">
            <Label htmlFor="directory-specialty">Specialty</Label>
            <Select value={specialty} onValueChange={setSpecialty}>
              <SelectTrigger id="directory-specialty" className="w-full">
                <SelectValue placeholder="All specialties" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All specialties</SelectItem>
                {MEDICAL_DEPARTMENTS.map((department) => (
                  <SelectItem
                    key={department.slug}
                    value={department.name}
                  >
                    {department.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="directory-city">City</Label>
            <Input
              id="directory-city"
              name="location"
              placeholder="e.g. Toronto"
              autoComplete="address-level2"
              value={city}
              onChange={(event) => setCity(event.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 md:flex-nowrap">
            <Button type="submit" className="w-full md:w-auto">
              <Search className="size-4" aria-hidden="true" />
              Search
            </Button>
            {hasFilters ? (
              <Button
                type="button"
                variant="outline"
                onClick={clearFilters}
              >
                <X className="size-4" aria-hidden="true" />
                Clear
              </Button>
            ) : null}
          </div>
        </div>
      </form>

      <div className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
          <h2 className="text-lg font-semibold tracking-tight">
            Verified specialists
          </h2>
          {status === "success" && doctors ? (
            <span className="font-mono text-xs text-muted-foreground">
              {doctors.length}{" "}
              {doctors.length === 1 ? "result" : "results"}
            </span>
          ) : null}
        </div>

        <div className="mt-5">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-72 animate-pulse rounded-panel bg-muted"
                />
              ))}
              <span className="sr-only">Loading specialists...</span>
            </div>
          ) : error ? (
            <div className="max-w-xl">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Unable to load specialists</AlertTitle>
                <AlertDescription>
                  {error.message || "Please try again in a moment."}
                </AlertDescription>
              </Alert>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => {
                  void loadDoctors({
                    specialty: activeSpecialty,
                    location: activeLocation,
                    verified: true,
                    limit: 50,
                  });
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : doctors && doctors.length > 0 ? (
            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          ) : (
            <div className="rounded-panel border border-dashed border-border bg-card px-5 py-12 text-center">
              <p className="font-medium">No verified specialists matched.</p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                Try a different specialty or city, or clear the filters to see
                the full directory.
              </p>
              {hasFilters ? (
                <Button
                  type="button"
                  variant="outline"
                  className="mt-5"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
