"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Route } from "next";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  ArrowRight,
  CalendarCheck2,
  CircleAlert,
  ClipboardCheck,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
  UserRound,
} from "lucide-react";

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
import { useAuth } from "@/components/auth/auth-provider";
import { useApiAction } from "@/hooks/use-api-action";
import type { DoctorVerificationStatus } from "@/lib/api/models";
import { doctorsService } from "@/lib/api/services/doctors.service";
import { workspaceService } from "@/lib/api/services/workspace.service";
import { cn } from "@/lib/utils";

const verificationCopy: Record<
  DoctorVerificationStatus,
  { title: string; description: string }
> = {
  verified: {
    title: "Verified specialist",
    description:
      "This profile has completed the WeCare verification review.",
  },
  pending: {
    title: "Verification pending",
    description:
      "This profile is still awaiting the WeCare verification review.",
  },
  rejected: {
    title: "Verification rejected",
    description:
      "This profile was not approved during the WeCare verification review.",
  },
};

export function SpecialistDetailSkeleton() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="h-11 w-44 animate-pulse rounded-control bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="h-[30rem] animate-pulse rounded-panel bg-muted" />
        <div className="h-64 animate-pulse rounded-panel bg-muted" />
      </div>
      <span className="sr-only">Loading specialist profile...</span>
    </section>
  );
}

export function SpecialistDetail() {
  const params = useParams<{ id: string }>();
  const idParam = params.id;
  const doctorId =
    typeof idParam === "string"
      ? idParam
      : Array.isArray(idParam)
        ? idParam[0] ?? ""
        : "";

  const { user } = useAuth();
  const [isSavingDoctor, setIsSavingDoctor] = useState(false);

  const {
    execute: loadDoctor,
    status,
    data: doctor,
    error,
  } = useApiAction(doctorsService.getById);

  useEffect(() => {
    if (doctorId) {
      void loadDoctor(doctorId);
    }
  }, [doctorId, loadDoctor]);

  const isLoading = status === "idle" || status === "loading";

  if (isLoading) {
    return <SpecialistDetailSkeleton />;
  }

  if (error || !doctor) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <Link
          href="/specialists"
          className="inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-semibold text-brand-800 outline-none transition-colors hover:text-clay-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to specialists
        </Link>
        <div className="mt-6">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load this specialist</AlertTitle>
            <AlertDescription>
              {error?.message || "Specialist profile not found."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadDoctor(doctorId);
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      </section>
    );
  }

  const name = getDoctorDisplayName(doctor);
  const specialty = getDoctorSpecialty(doctor);
  const image = getDoctorImage(doctor);
  const conditions = getDoctorConditions(doctor);
  const department = doctor.department?.name?.trim();
  const location = doctor.location?.trim();
  const verificationStatus: DoctorVerificationStatus =
    doctor.verificationStatus ||
    (doctor.isVerified ? "verified" : "pending");
  const verification = verificationCopy[verificationStatus];
  const experience =
    doctor.experienceYears > 0
      ? `${doctor.experienceYears} ${
          doctor.experienceYears === 1 ? "year" : "years"
        }`
      : "Not listed";
  const bookingHref =
    `/specialists/${encodeURIComponent(doctor.id)}/book` as Route;
  async function handleSaveDoctor() {
    if (!doctor) {
      return;
    }
    setIsSavingDoctor(true);
    const result = await workspaceService.saveSpecialist(doctor.id);
    if (result.success) {
      toast.success("Specialist saved to your wishlist.");
    } else {
      toast.error(result.error.message || "Unable to save specialist.");
    }
    setIsSavingDoctor(false);
  }


  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
      <Link
        href="/specialists"
        className="inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-semibold text-brand-800 outline-none transition-colors hover:text-clay-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to specialists
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
        <div className="rounded-panel border border-border bg-card p-5 sm:p-7">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <Avatar className="size-24 rounded-panel border-border">
              {image ? (
                <AvatarImage src={image} alt={name} />
              ) : (
                <AvatarFallback className="rounded-panel bg-brand-100 text-xl font-semibold text-brand-800">
                  {getDoctorInitials(name)}
                </AvatarFallback>
              )}
            </Avatar>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                  {name}
                </h1>
                <DoctorVerificationBadge status={verificationStatus} />
              </div>
              <p className="mt-2 text-base font-medium text-brand-800">
                {specialty}
              </p>
              {department ? (
                <p className="mt-1 text-sm text-muted-foreground">
                  {department}
                </p>
              ) : null}
            </div>
          </div>

          <dl className="mt-6 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="size-4" aria-hidden="true" />
                Location
              </dt>
              <dd className="text-right font-medium text-foreground">
                {location || "Not listed"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <UserRound className="size-4" aria-hidden="true" />
                Experience
              </dt>
              <dd className="text-right font-medium text-foreground">
                {experience}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <Stethoscope className="size-4" aria-hidden="true" />
                Consultation fee
              </dt>
              <dd className="text-right font-medium text-foreground">
                {formatConsultationFee(doctor.consultationFee)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-2 text-muted-foreground">
                <CalendarCheck2 className="size-4" aria-hidden="true" />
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
                {doctor.isAvailable ? "Available" : "Unavailable"}
              </dd>
            </div>
          </dl>

          <div className="mt-6 border-t border-border pt-5">
            <h2 className="text-base font-semibold tracking-tight">About</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
              {doctor.bio?.trim() ||
                "This specialist has not added a biography yet."}
            </p>
          </div>

          {conditions.length > 0 ? (
            <div className="mt-6 border-t border-border pt-5">
              <h2 className="text-base font-semibold tracking-tight">
                Medical conditions
              </h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {conditions.map((condition) => (
                  <Badge
                    key={condition}
                    variant="secondary"
                    className="font-normal text-secondary-foreground"
                  >
                    {condition}
                  </Badge>
                ))}
              </div>
            </div>
          ) : null}

          {doctor.qualification || doctor.licenseNumber ? (
            <div className="mt-6 border-t border-border pt-5">
              <h2 className="text-base font-semibold tracking-tight">
                Credentials
              </h2>
              <dl className="mt-3 grid gap-2.5 text-sm">
                {doctor.qualification?.trim() ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <ClipboardCheck
                        className="size-4"
                        aria-hidden="true"
                      />
                      Qualification
                    </dt>
                    <dd className="text-right font-medium text-foreground">
                      {doctor.qualification}
                    </dd>
                  </div>
                ) : null}
                {doctor.licenseNumber?.trim() ? (
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <dt className="flex items-center gap-2 text-muted-foreground">
                      <ShieldCheck
                        className="size-4"
                        aria-hidden="true"
                      />
                      License number
                    </dt>
                    <dd className="text-right font-mono text-xs font-medium text-foreground">
                      {doctor.licenseNumber}
                    </dd>
                  </div>
                ) : null}
              </dl>
            </div>
          ) : null}
        </div>

        <aside className="flex flex-col gap-5">
          <div className="rounded-panel border border-border bg-card p-5">
            <h2 className="text-base font-semibold tracking-tight">
              Book with {name}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Choose an available appointment time from the live schedule
              queue.
            </p>
            <Button asChild className="mt-4 w-full">
              <Link href={bookingHref}>
                Book appointment
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
            {user?.role === "patient" ? (
              <Button
                type="button"
                variant="outline"
                className="mt-2 w-full"
                disabled={isSavingDoctor}
                onClick={() => void handleSaveDoctor()}
              >
                <Bookmark className="size-4" aria-hidden="true" />
                {isSavingDoctor ? "Saving..." : "Save specialist"}
              </Button>
            ) : null}
          </div>

          <div className="rounded-panel border border-brand-800 bg-brand-950 p-5 text-brand-50">
            <ShieldCheck
              className="size-5 text-clay-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold tracking-tight">
              {verification.title}
            </h2>
            <p className="mt-2 text-sm leading-6 text-brand-50/70">
              {verification.description}
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
