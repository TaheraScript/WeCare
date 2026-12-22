import {
  BadgeCheck,
  CalendarCheck2,
  MapPin,
  Stethoscope,
  UserRound,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { Doctor } from "@/lib/api/models";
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

function formatConsultationFee(fee: number): string {
  if (!Number.isFinite(fee)) {
    return "Not listed";
  }

  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: fee % 1 === 0 ? 0 : 2,
  }).format(fee);
}

export function DoctorCard({ doctor }: { doctor: Doctor }) {
  const name = getDoctorDisplayName(doctor);
  const specialty = getDoctorSpecialty(doctor);
  const image = getDoctorImage(doctor);
  const department = doctor.department?.name?.trim();
  const location = doctor.location?.trim();
  const isVerified =
    doctor.isVerified || doctor.verificationStatus === "verified";
  const experience =
    doctor.experienceYears > 0
      ? `${doctor.experienceYears} ${
          doctor.experienceYears === 1 ? "year" : "years"
        }`
      : "Not listed";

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
            {isVerified ? (
              <Badge
                variant="outline"
                className="border-brand-200 bg-brand-50 text-brand-800"
              >
                <BadgeCheck aria-hidden="true" />
                Verified
              </Badge>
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
        </div>
      </div>

      {doctor.bio ? (
        <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">
          {doctor.bio}
        </p>
      ) : null}

      <dl className="mt-auto grid gap-2.5 border-t border-border pt-4 text-sm">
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
              doctor.isAvailable ? "text-brand-800" : "text-muted-foreground"
            )}
          >
            <span
              className={cn(
                "size-2 rounded-full",
                doctor.isAvailable ? "bg-brand-600" : "bg-muted-foreground/50"
              )}
              aria-hidden="true"
            />
            {doctor.isAvailable ? "Available" : "Unavailable"}
          </dd>
        </div>
      </dl>
    </article>
  );
}
