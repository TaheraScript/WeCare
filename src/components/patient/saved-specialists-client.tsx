"use client";

import { useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import {
  Bookmark,
  CalendarCheck2,
  CircleAlert,
  Loader2,
  MapPin,
  RotateCcw,
  Stethoscope,
  Trash2,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { formatPatientDate } from "@/components/patient/patient-format";
import { useSavedSpecialists } from "@/components/patient/saved-specialists-provider";
import {
  DoctorVerificationBadge,
  formatConsultationFee,
  getDoctorConditions,
  getDoctorDisplayName,
  getDoctorImage,
  getDoctorInitials,
  getDoctorSpecialty,
} from "@/components/specialists/doctor-card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { DoctorVerificationStatus } from "@/lib/api/models";
import type { SavedSpecialist } from "@/lib/api/services/saved-specialists.service";
import { cn } from "@/lib/utils";

export function SavedSpecialistsClient() {
  const {
    savedSpecialists,
    isLoading,
    errorMessage,
    refresh,
    removeSaved,
  } = useSavedSpecialists();
  const [removingId, setRemovingId] = useState<string | null>(null);

  async function handleRemove(entry: SavedSpecialist) {
    if (removingId) {
      return;
    }

    setRemovingId(entry.id);
    try {
      const result = await removeSaved({
        savedId: entry.id,
        doctorId: entry.doctorId ?? entry.doctor?.id ?? null,
      });

      if (!result.success) {
        toast.error(result.error || "Unable to remove specialist.");
        return;
      }

      toast.success("Specialist removed from your saved list.");
    } finally {
      setRemovingId(null);
    }
  }

  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="flex flex-col gap-5 border-b border-border pb-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="flex items-center gap-2 font-mono text-xs font-medium tracking-wide text-muted-foreground uppercase">
            <Bookmark className="size-4 text-brand-700" aria-hidden="true" />
            Patient saved list
          </p>
          <h1 className="mt-3 font-display text-4xl font-medium tracking-tight text-balance sm:text-5xl">
            Saved specialists
          </h1>
          <p className="mt-3 text-base leading-7 text-pretty text-muted-foreground">
            Keep the specialists you want to revisit in one place for quick
            booking and follow-up.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isLoading && savedSpecialists.length > 0 ? (
            <span className="font-mono text-xs text-muted-foreground">
              {savedSpecialists.length}{" "}
              {savedSpecialists.length === 1 ? "specialist" : "specialists"}
            </span>
          ) : null}
          <Button asChild variant="outline">
            <Link href="/specialists">Browse specialists</Link>
          </Button>
        </div>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-8 grid gap-5 md:grid-cols-2"
        >
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-80 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading saved specialists...</span>
        </div>
      ) : errorMessage && savedSpecialists.length === 0 ? (
        <div className="mt-8 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load saved specialists</AlertTitle>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void refresh();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : savedSpecialists.length === 0 ? (
        <div className="mt-8 rounded-panel border border-dashed border-border bg-card px-5 py-14 text-center">
          <span className="mx-auto flex size-12 items-center justify-center rounded-panel border border-border bg-background text-brand-700">
            <Bookmark className="size-6" aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-lg font-semibold tracking-tight">
            No saved specialists yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Open a specialist listing or profile and choose Save to keep that
            specialist here for later.
          </p>
          <Button asChild className="mt-5">
            <Link href="/specialists">Find a specialist</Link>
          </Button>
        </div>
      ) : (
        <>
          {errorMessage ? (
            <div className="mt-6">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Saved specialists refresh failed</AlertTitle>
                <AlertDescription>{errorMessage}</AlertDescription>
              </Alert>
            </div>
          ) : null}

          <ul className="mt-8 grid gap-5 md:grid-cols-2">
            {savedSpecialists.map((entry) => {
              const doctor = entry.doctor ?? entry.specialist ?? null;
              const doctorId = entry.doctorId ?? doctor?.id ?? null;
              const name = doctor
                ? getDoctorDisplayName(doctor)
                : "Saved specialist";
              const specialty = doctor
                ? getDoctorSpecialty(doctor)
                : "Specialist details unavailable";
              const image = doctor ? getDoctorImage(doctor) : undefined;
              const conditions = doctor ? getDoctorConditions(doctor) : [];
              const department = doctor?.department?.name?.trim();
              const location = doctor?.location?.trim();
              const verificationStatus: DoctorVerificationStatus | null = doctor
                ? doctor.verificationStatus ||
                  (doctor.isVerified ? "verified" : "pending")
                : null;
              const experience =
                doctor && doctor.experienceYears > 0
                  ? `${doctor.experienceYears} ${
                      doctor.experienceYears === 1 ? "year" : "years"
                    }`
                  : "Not listed";
              const savedDate = formatPatientDate(
                entry.savedAt ?? entry.createdAt
              );
              const isRemoving = removingId === entry.id;

              return (
                <li
                  key={entry.id}
                  className="flex h-full flex-col gap-4 rounded-panel border border-border bg-card p-5"
                >
                  <div className="flex items-start gap-3">
                    <Avatar className="size-14 rounded-panel border-border">
                      {image ? (
                        <AvatarImage src={image} alt={name} />
                      ) : (
                        <AvatarFallback className="rounded-panel bg-brand-100 text-sm font-semibold text-brand-800">
                          {getDoctorInitials(doctor ? name : "Saved")}
                        </AvatarFallback>
                      )}
                    </Avatar>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-semibold tracking-tight">
                          {name}
                        </h2>
                        {verificationStatus ? (
                          <DoctorVerificationBadge
                            status={verificationStatus}
                          />
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm font-medium text-brand-800">
                        {specialty}
                      </p>
                      {department ? (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {department}
                        </p>
                      ) : null}
                      <p className="mt-1.5 font-mono text-[11px] text-muted-foreground">
                        Saved {savedDate}
                      </p>
                    </div>
                  </div>

                  {doctor ? (
                    <>
                      {doctor.bio?.trim() ? (
                        <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
                          {doctor.bio}
                        </p>
                      ) : null}

                      {conditions.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5">
                          {conditions.slice(0, 4).map((condition) => (
                            <Badge
                              key={condition}
                              variant="secondary"
                              className="font-normal text-secondary-foreground"
                            >
                              {condition}
                            </Badge>
                          ))}
                        </div>
                      ) : null}

                      <dl className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                        <div className="flex items-center justify-between gap-3">
                          <dt className="flex items-center gap-2 text-muted-foreground">
                            <MapPin
                              className="size-4"
                              aria-hidden="true"
                            />
                            Location
                          </dt>
                          <dd className="text-right font-medium">
                            {location || "Not listed"}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="flex items-center gap-2 text-muted-foreground">
                            <Stethoscope
                              className="size-4"
                              aria-hidden="true"
                            />
                            Fee
                          </dt>
                          <dd className="text-right font-medium">
                            {formatConsultationFee(doctor.consultationFee)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="flex items-center gap-2 text-muted-foreground">
                            <UserRound
                              className="size-4"
                              aria-hidden="true"
                            />
                            Experience
                          </dt>
                          <dd className="text-right font-medium">
                            {experience}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-3">
                          <dt className="flex items-center gap-2 text-muted-foreground">
                            <CalendarCheck2
                              className="size-4"
                              aria-hidden="true"
                            />
                            Availability
                          </dt>
                          <dd
                            className={cn(
                              "inline-flex items-center gap-2 text-right font-medium",
                              doctor.isAvailable
                                ? "text-brand-800"
                                : "text-muted-foreground"
                            )}
                          >
                            <span
                              className={cn(
                                "size-2 rounded-full",
                                doctor.isAvailable
                                  ? "bg-brand-600"
                                  : "bg-muted-foreground/50"
                              )}
                              aria-hidden="true"
                            />
                            {doctor.isAvailable
                              ? "Available"
                              : "Unavailable"}
                          </dd>
                        </div>
                      </dl>
                    </>
                  ) : (
                    <p className="rounded-panel border border-dashed border-border bg-background px-4 py-3 text-sm leading-6 text-muted-foreground">
                      This specialist profile is currently unavailable. You can
                      still remove this saved entry.
                    </p>
                  )}

                  <div className="mt-auto flex flex-wrap items-center gap-2 border-t border-border pt-4">
                    {doctorId ? (
                      <>
                        <Button asChild size="sm">
                          <Link
                            href={
                              `/specialists/${encodeURIComponent(
                                doctorId
                              )}` as Route
                            }
                          >
                            View profile
                          </Link>
                        </Button>
                        <Button asChild size="sm" variant="outline">
                          <Link
                            href={
                              `/specialists/${encodeURIComponent(
                                doctorId
                              )}/book` as Route
                            }
                          >
                            Book appointment
                          </Link>
                        </Button>
                      </>
                    ) : null}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive sm:ml-auto"
                      disabled={Boolean(removingId)}
                      aria-busy={isRemoving}
                      onClick={() => {
                        void handleRemove(entry);
                      }}
                    >
                      {isRemoving ? (
                        <Loader2
                          className="size-4 animate-spin"
                          aria-hidden="true"
                        />
                      ) : (
                        <Trash2 className="size-4" aria-hidden="true" />
                      )}
                      {isRemoving ? "Removing..." : "Remove"}
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
