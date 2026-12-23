import type { Route } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck2,
  CircleAlert,
  Clock3,
  MapPin,
  Stethoscope,
  UserRound,
  type LucideIcon,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SaveSpecialistButton } from "@/components/patient/save-specialist-button";
import type {
  Doctor,
  DoctorVerificationStatus,
} from "@/lib/api/models";
import { cn } from "@/lib/utils";

export function getDoctorDisplayName(doctor: Doctor): string {
  const name = doctor.name?.trim() || doctor.user?.name?.trim();
  return name || "WeCare specialist";
}

export function getDoctorSpecialty(doctor: Doctor): string {
  const specialty = doctor.specialty?.trim() || doctor.specialization?.trim();
  return specialty || "Specialty not listed";
}

export function getDoctorImage(doctor: Doctor): string | undefined {
  return doctor.image?.trim() || doctor.user?.image?.trim() || undefined;
}

export function getDoctorInitials(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) {
    return "WC";
  }

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return trimmed.slice(0, 2).toUpperCase();
}

export function getDoctorConditions(doctor: Doctor): string[] {
  const conditions = doctor.medicalConditions ?? doctor.conditions ?? [];
  if (!Array.isArray(conditions)) {
    return [];
  }

  return [
    ...new Set(
      conditions
        .map((condition) => condition.trim())
        .filter((condition) => condition.length > 0)
    ),
  ];
}

export function formatConsultationFee(fee: number): string {
  if (!Number.isFinite(fee)) {
    return "Not listed";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: fee % 1 === 0 ? 0 : 2,
  }).format(fee);
}

export function DoctorVerificationBadge({
  status,
  className,
}: {
  status: DoctorVerificationStatus;
  className?: string;
}) {
  const config: Record<
    DoctorVerificationStatus,
    { label: string; icon: LucideIcon; styles: string }
  > = {
    verified: {
      label: "Verified",
      icon: BadgeCheck,
      styles: "border-brand-200 bg-brand-50 text-brand-800",
    },
    pending: {
      label: "Pending",
      icon: Clock3,
      styles: "border-clay-200 bg-clay-50 text-clay-800",
    },
    rejected: {
      label: "Rejected",
      icon: CircleAlert,
      styles: "border-destructive/30 bg-destructive/10 text-destructive",
    },
  };
  const { label, icon: Icon, styles } = config[status];

  return (
    <Badge variant="outline" className={cn(styles, className)}>
      <Icon aria-hidden="true" />
      {label}
    </Badge>
  );
}

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const name = getDoctorDisplayName(doctor);
  const specialty = getDoctorSpecialty(doctor);
  const image = getDoctorImage(doctor);
  const department = doctor.department?.name?.trim();
  const location = doctor.location?.trim();
  const conditions = getDoctorConditions(doctor);
  const verificationStatus: DoctorVerificationStatus =
    doctor.verificationStatus ||
    (doctor.isVerified ? "verified" : "pending");
  const experience =
    doctor.experienceYears > 0
      ? `${doctor.experienceYears} ${
          doctor.experienceYears === 1 ? "year" : "years"
        }`
      : "Not listed";
  const profileHref = `/specialists/${encodeURIComponent(doctor.id)}` as Route;
  const bookingHref =
    `/specialists/${encodeURIComponent(doctor.id)}/book` as Route;

  return (
    <article className="flex h-full flex-col gap-5 rounded-panel border border-border bg-card p-5">
      <div className="flex items-start gap-4">
        <Avatar className="size-14 rounded-panel border-border">
          {image ? (
            <AvatarImage src={image} alt={name} />
          ) : (
            <AvatarFallback className="rounded-panel bg-brand-100 text-sm font-semibold text-brand-800">
              {getDoctorInitials(name)}
            </AvatarFallback>
          )}
        </Avatar>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-base font-semibold tracking-tight">{name}</h3>
            <DoctorVerificationBadge status={verificationStatus} />
          </div>
          <p className="mt-1 text-sm font-medium text-brand-800">
            {specialty}
          </p>
          {department ? (
            <p className="mt-0.5 text-xs text-muted-foreground">
              {department}
            </p>
          ) : null}
        </div>
      </div>

      {doctor.bio ? (
        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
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

      <div className="mt-auto flex flex-col gap-4 border-t border-border pt-4">
        <dl className="grid gap-2.5 text-sm">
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
              Consultation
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

        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm" className="flex-1">
            <Link href={profileHref}>View profile</Link>
          </Button>
          <Button asChild size="sm" className="flex-1">
            <Link href={bookingHref}>Book appointment</Link>
          </Button>
        </div>
        <SaveSpecialistButton
          doctorId={doctor.id}
          doctorName={name}
          className="w-full"
        />
      </div>
    </article>
  );
}
