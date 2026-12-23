"use client";

import { useEffect, useState } from "react";
import {
  BadgeCheck,
  CheckCircle2,
  CircleAlert,
  ExternalLink,
  FileCheck,
  Loader2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  loadAdminApplications,
  type ApplicationStatusFilter,
} from "@/components/admin/admin-data";
import { FormAlert } from "@/components/auth/form-alert";
import {
  DoctorVerificationBadge,
  formatConsultationFee,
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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApiAction } from "@/hooks/use-api-action";
import type { Doctor, DoctorVerificationStatus } from "@/lib/api/models";
import { adminService } from "@/lib/api/services/admin.service";
import { cn } from "@/lib/utils";

const filterOptions: { value: ApplicationStatusFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "verified", label: "Verified" },
  { value: "rejected", label: "Rejected" },
];

function getVerificationStatus(doctor: Doctor): DoctorVerificationStatus {
  return doctor.verificationStatus || (doctor.isVerified ? "verified" : "pending");
}

function isSafeHttpUrl(value: string | null | undefined): value is string {
  if (!value?.trim()) {
    return false;
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function DocumentLink({
  label,
  url,
}: {
  label: string;
  url: string | null | undefined;
}) {
  if (!url?.trim()) {
    return (
      <div className="rounded-panel border border-dashed border-border bg-card px-4 py-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 text-sm text-muted-foreground">Not submitted</p>
      </div>
    );
  }

  if (!isSafeHttpUrl(url)) {
    return (
      <div className="rounded-panel border border-dashed border-border bg-card px-4 py-3">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-1 text-sm text-destructive">Document link is invalid</p>
      </div>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-start gap-3 rounded-panel border border-border bg-card px-4 py-3 transition-colors outline-none hover:border-brand-300 focus-visible:ring-3 focus-visible:ring-ring"
    >
      <FileCheck
        className="mt-0.5 size-4 shrink-0 text-brand-700"
        aria-hidden="true"
      />
      <span className="min-w-0">
        <span className="block text-xs font-medium text-muted-foreground">
          {label}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-sm font-medium text-brand-800 underline underline-offset-4">
          Open document
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </span>
      </span>
    </a>
  );
}

export function AdminApplicationsSection({
  onChanged,
}: {
  onChanged?: () => void;
}) {
  const {
    execute: loadApplications,
    status,
    data: applications,
    error,
  } = useApiAction(loadAdminApplications);

  const [filter, setFilter] = useState<ApplicationStatusFilter>("all");
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<{
    doctorId: string;
    action: "approve" | "reject" | "toggle";
  } | null>(null);
  const [actionError, setActionError] = useState<{
    doctorId: string;
    message: string;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void loadApplications();
  }, [loadApplications]);

  const records = applications ?? [];
  const isInitialLoading =
    status === "idle" || (status === "loading" && !applications);
  const isRefreshing = status === "loading" && Boolean(applications);

  const counts: Record<ApplicationStatusFilter, number> = {
    all: records.length,
    pending: 0,
    verified: 0,
    rejected: 0,
  };
  for (const record of records) {
    counts[getVerificationStatus(record)] += 1;
  }

  const filteredRecords =
    filter === "all"
      ? records
      : records.filter(
          (record) => getVerificationStatus(record) === filter
        );

  function getReviewNote(doctorId: string): string {
    return reviewNotes[doctorId] ?? "";
  }

  function updateReviewNote(doctorId: string, value: string) {
    setReviewNotes((previous) => ({ ...previous, [doctorId]: value }));
  }

  async function handleApprove(doctor: Doctor) {
    if (busy) {
      return;
    }

    const note = getReviewNote(doctor.id).trim();
    setBusy({ doctorId: doctor.id, action: "approve" });
    setActionError(null);
    setNotice(null);

    try {
      const result = await adminService.approveApplication(doctor.id, {
        verificationNote: note || undefined,
      });

      if (!result.success) {
        setActionError({
          doctorId: doctor.id,
          message:
            result.error.message ||
            "Unable to approve this doctor application.",
        });
        return;
      }

      setReviewNotes((previous) => {
        const next = { ...previous };
        delete next[doctor.id];
        return next;
      });
      setNotice(
        `Doctor application approved${
          doctor.name ? ` for ${getDoctorDisplayName(doctor)}` : ""
        }.`
      );
      await loadApplications();
      onChanged?.();
    } catch (error) {
      setActionError({
        doctorId: doctor.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to approve this doctor application.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleReject(doctor: Doctor) {
    if (busy) {
      return;
    }

    const note = getReviewNote(doctor.id).trim();
    setBusy({ doctorId: doctor.id, action: "reject" });
    setActionError(null);
    setNotice(null);

    try {
      const result = await adminService.rejectApplication(doctor.id, {
        verificationNote: note || undefined,
      });

      if (!result.success) {
        setActionError({
          doctorId: doctor.id,
          message:
            result.error.message ||
            "Unable to reject this doctor application.",
        });
        return;
      }

      setReviewNotes((previous) => {
        const next = { ...previous };
        delete next[doctor.id];
        return next;
      });
      setNotice(
        `Doctor application rejected${
          doctor.name ? ` for ${getDoctorDisplayName(doctor)}` : ""
        }.`
      );
      await loadApplications();
      onChanged?.();
    } catch (error) {
      setActionError({
        doctorId: doctor.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to reject this doctor application.",
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleToggleVerification(doctor: Doctor) {
    if (busy) {
      return;
    }

    setBusy({ doctorId: doctor.id, action: "toggle" });
    setActionError(null);
    setNotice(null);

    try {
      const result = await adminService.toggleDoctorVerification(doctor.id);

      if (!result.success) {
        setActionError({
          doctorId: doctor.id,
          message:
            result.error.message ||
            "Unable to toggle this doctor's verification.",
        });
        return;
      }

      setNotice(
        result.data.verificationStatus === "verified"
          ? `Verification enabled${
              result.data.name
                ? ` for ${getDoctorDisplayName(result.data)}`
                : ""
            }.`
          : `Verification moved to pending${
              result.data.name
                ? ` for ${getDoctorDisplayName(result.data)}`
                : ""
            }.`
      );
      await loadApplications();
      onChanged?.();
    } catch (error) {
      setActionError({
        doctorId: doctor.id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to toggle this doctor's verification.",
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      aria-labelledby="admin-applications-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="admin-applications-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Doctor registration applications
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Review submitted licenses and certificates, then approve, reject,
              or toggle specialist verification.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void loadApplications();
          }}
          disabled={status === "loading"}
        >
          {isRefreshing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCcw className="size-4" aria-hidden="true" />
          )}
          {isRefreshing ? "Refreshing..." : "Refresh applications"}
        </Button>
      </div>

      {notice ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{notice}</p>
        </div>
      ) : null}

      {error && records.length > 0 ? (
        <div className="mt-5">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Application refresh failed</AlertTitle>
            <AlertDescription>
              {error.message || "Showing the last loaded applications."}
            </AlertDescription>
          </Alert>
        </div>
      ) : null}

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-4"
        >
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-72 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading doctor applications...</span>
        </div>
      ) : error && records.length === 0 ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load doctor applications</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadApplications();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <p className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm text-muted-foreground">
          No doctor applications have been submitted yet.
        </p>
      ) : (
        <>
          <div
            role="group"
            aria-label="Filter doctor applications by verification status"
            className="mt-5 flex flex-wrap gap-2"
          >
            {filterOptions.map((option) => {
              const isActive = filter === option.value;

              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setFilter(option.value)}
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-control border px-3 text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
                    isActive
                      ? "border-brand-300 bg-brand-50 text-brand-900"
                      : "border-border bg-background text-muted-foreground hover:bg-muted"
                  )}
                >
                  {option.label}
                  <span className="font-mono text-xs">
                    {counts[option.value]}
                  </span>
                </button>
              );
            })}
          </div>

          {filteredRecords.length === 0 ? (
            <p className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm text-muted-foreground">
              No doctor applications match this status filter.
            </p>
          ) : (
            <div className="mt-5 flex flex-col gap-4">
              {filteredRecords.map((doctor) => {
                const doctorName = getDoctorDisplayName(doctor);
                const statusValue = getVerificationStatus(doctor);
                const image = getDoctorImage(doctor);
                const busyAction =
                  busy?.doctorId === doctor.id ? busy.action : null;
                const isBusy = busy?.doctorId === doctor.id;
                const noteValue = getReviewNote(doctor.id);
                const licenseUrl =
                  doctor.licenseDocumentUrl ?? doctor.licenseUrl;

                return (
                  <article
                    key={doctor.id}
                    className="rounded-panel border border-border bg-background p-4 sm:p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <Avatar className="size-12 rounded-control border-border">
                          {image ? (
                            <AvatarImage src={image} alt={doctorName} />
                          ) : (
                            <AvatarFallback className="rounded-control bg-brand-100 text-sm font-semibold text-brand-800">
                              {getDoctorInitials(doctorName)}
                            </AvatarFallback>
                          )}
                        </Avatar>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-semibold tracking-tight">
                              {doctorName}
                            </h3>
                            <DoctorVerificationBadge status={statusValue} />
                          </div>
                          <p className="mt-1 text-sm font-medium text-brand-800">
                            {getDoctorSpecialty(doctor)}
                            {doctor.department?.name
                              ? ` · ${doctor.department.name}`
                              : ""}
                          </p>
                          {doctor.user ? (
                            <p className="mt-1 break-words text-xs text-muted-foreground">
                              {[
                                doctor.user.email,
                                doctor.user.phone,
                              ]
                                .filter(Boolean)
                                .join(" · ") || "No contact details listed"}
                            </p>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-4 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <dt className="text-xs font-medium text-muted-foreground">
                          License number
                        </dt>
                        <dd className="mt-0.5 font-medium">
                          {doctor.licenseNumber?.trim() || "Not listed"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-muted-foreground">
                          Qualification
                        </dt>
                        <dd className="mt-0.5 font-medium">
                          {doctor.qualification?.trim() || "Not listed"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-muted-foreground">
                          Experience
                        </dt>
                        <dd className="mt-0.5 font-medium">
                          {doctor.experienceYears > 0
                            ? `${doctor.experienceYears} ${
                                doctor.experienceYears === 1
                                  ? "year"
                                  : "years"
                              }`
                            : "Not listed"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-muted-foreground">
                          Consultation fee
                        </dt>
                        <dd className="mt-0.5 font-medium">
                          {formatConsultationFee(doctor.consultationFee)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-muted-foreground">
                          Location
                        </dt>
                        <dd className="mt-0.5 font-medium">
                          {doctor.location?.trim() || "Not listed"}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs font-medium text-muted-foreground">
                          Submitted
                        </dt>
                        <dd className="mt-0.5 font-medium">
                          {doctor.createdAt
                            ? String(doctor.createdAt).slice(0, 10)
                            : "Not listed"}
                        </dd>
                      </div>
                      {doctor.verificationNote?.trim() ? (
                        <div className="sm:col-span-2">
                          <dt className="text-xs font-medium text-muted-foreground">
                            Existing verification note
                          </dt>
                          <dd className="mt-0.5 leading-6">
                            {doctor.verificationNote}
                          </dd>
                        </div>
                      ) : null}
                    </dl>

                    {doctor.bio?.trim() ? (
                      <p className="mt-3 border-t border-border pt-3 text-sm leading-6 text-muted-foreground">
                        {doctor.bio}
                      </p>
                    ) : null}

                    <div className="mt-4 border-t border-border pt-4">
                      <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                        Submitted licenses and certificates
                      </h4>
                      <div className="mt-2 grid gap-2 sm:grid-cols-2">
                        <DocumentLink label="License document" url={licenseUrl} />
                        <DocumentLink
                          label="Certificate"
                          url={doctor.certificateUrl}
                        />
                      </div>
                    </div>

                    {actionError?.doctorId === doctor.id ? (
                      <div className="mt-4">
                        <FormAlert
                          title="Unable to update application"
                          message={actionError.message}
                        />
                      </div>
                    ) : null}

                    <div className="mt-4 grid gap-2">
                      <Label htmlFor={`application-note-${doctor.id}`}>
                        Review note (optional)
                      </Label>
                      <Textarea
                        id={`application-note-${doctor.id}`}
                        rows={2}
                        maxLength={1000}
                        placeholder="Add context for approval, rejection, or verification changes."
                        value={noteValue}
                        onChange={(event) =>
                          updateReviewNote(doctor.id, event.target.value)
                        }
                        disabled={Boolean(isBusy)}
                      />
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                      {statusValue !== "verified" ? (
                        <Button
                          type="button"
                          size="sm"
                          onClick={() => {
                            void handleApprove(doctor);
                          }}
                          disabled={Boolean(isBusy)}
                        >
                          {busyAction === "approve" ? (
                            <Loader2
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <CheckCircle2
                              className="size-4"
                              aria-hidden="true"
                            />
                          )}
                          {busyAction === "approve"
                            ? "Approving..."
                            : "Approve"}
                        </Button>
                      ) : null}

                      {statusValue !== "rejected" ? (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          onClick={() => {
                            void handleReject(doctor);
                          }}
                          disabled={Boolean(isBusy)}
                        >
                          {busyAction === "reject" ? (
                            <Loader2
                              className="size-4 animate-spin"
                              aria-hidden="true"
                            />
                          ) : (
                            <XCircle
                              className="size-4"
                              aria-hidden="true"
                            />
                          )}
                          {busyAction === "reject"
                            ? "Rejecting..."
                            : "Reject"}
                        </Button>
                      ) : null}

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          void handleToggleVerification(doctor);
                        }}
                        disabled={Boolean(isBusy)}
                      >
                        {busyAction === "toggle" ? (
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <BadgeCheck
                            className="size-4"
                            aria-hidden="true"
                          />
                        )}
                        {busyAction === "toggle"
                          ? "Updating..."
                          : "Toggle verification"}
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </section>
  );
}
