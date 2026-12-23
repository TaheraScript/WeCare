"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CircleAlert,
  RotateCcw,
} from "lucide-react";

import { DoctorCard } from "@/components/specialists/doctor-card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import { doctorsService } from "@/lib/api/services/doctors.service";

export function FeaturedSpecialists() {
  const {
    execute: loadFeatured,
    status,
    data: doctors,
    error,
  } = useApiAction(doctorsService.featured);

  useEffect(() => {
    void loadFeatured({ limit: 6 });
  }, [loadFeatured]);

  const isLoading = status === "idle" || status === "loading";

  return (
    <section
      aria-labelledby="featured-specialists-heading"
      className="bg-background py-20 sm:py-24"
    >
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col gap-5 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <h2
              id="featured-specialists-heading"
              className="font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl"
            >
              Featured verified specialists
            </h2>
            <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
              Real specialist profiles from the live WeCare directory, reviewed
              before they appear in search.
            </p>
          </div>
          <Button asChild variant="outline" className="w-fit">
            <Link href="/specialists">
              Browse all specialists
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        </div>

        <div className="mt-8">
          {isLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="grid gap-5 md:grid-cols-2 lg:grid-cols-3"
            >
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-[30rem] animate-pulse rounded-panel bg-muted"
                />
              ))}
              <span className="sr-only">Loading featured specialists...</span>
            </div>
          ) : error ? (
            <div className="max-w-xl">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Unable to load featured specialists</AlertTitle>
                <AlertDescription>
                  {error.message || "Please try again in a moment."}
                </AlertDescription>
              </Alert>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => {
                  void loadFeatured({ limit: 6 });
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
              <p className="font-medium">
                No verified specialists are published yet.
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                When verified specialist profiles are added to WeCare-Server,
                they will appear here from the live directory.
              </p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/specialists">Open the directory</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
