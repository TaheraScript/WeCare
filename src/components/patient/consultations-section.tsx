"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CircleAlert,
  ClipboardCheck,
  Download,
  Loader2,
  RotateCcw,
  Stethoscope,
} from "lucide-react";

import {
  loadPatientConsultations,
} from "@/components/patient/patient-data";
import { formatPatientDate } from "@/components/patient/patient-format";
import {
  getDoctorDisplayName,
  getDoctorSpecialty,
} from "@/components/specialists/doctor-card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import { consultationsService } from "@/lib/api/services/consultations.service";

export function PatientConsultationsSection() {
  const {
    execute: loadConsultations,
    status,
    data: records,
    error,
  } = useApiAction(loadPatientConsultations);

  useEffect(() => {
    void loadConsultations();
  }, [loadConsultations]);

  const isLoading = status === "idle" || status === "loading";
  const consultations = records ?? [];
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  async function handleDownload(consultationId: string) {
    if (downloadingId) {
      return;
    }

    setDownloadingId(consultationId);
    try {
      const result = await consultationsService.download(consultationId);

      if (!result.success || typeof result.data !== "string") {
        toast.error(
          !result.success
            ? result.error.message || "Unable to download consultation note."
            : "Unable to download consultation note."
        );
        return;
      }

      const blob = new Blob([result.data], {
        type: "text/plain;charset=utf-8",
      });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `consultation-note-${consultationId}.txt`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      toast.success("Consultation note downloaded.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to download consultation note."
      );
    } finally {
      setDownloadingId(null);
    }
  }

  return (
    <section
      aria-labelledby="patient-consultations-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start gap-3 border-b border-border pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
          <ClipboardCheck className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="patient-consultations-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Consultation records
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Diagnosis, notes, and follow-up dates shared by your specialist.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-4"
        >
          <div className="h-40 animate-pulse rounded-panel bg-muted" />
          <div className="h-40 animate-pulse rounded-panel bg-muted" />
          <span className="sr-only">Loading consultation records...</span>
        </div>
      ) : error ? (
        <div className="mt-5">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load consultation records</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadConsultations();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : consultations.length === 0 ? (
        <p className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm leading-6 text-muted-foreground">
          No consultation records are available yet. Notes from completed
          visits will appear here.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {consultations.map(({ consultation, doctor }) => (
            <li
              key={consultation.id}
              className="rounded-panel border border-border bg-background p-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-control border border-border bg-card text-brand-700">
                    <Stethoscope className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold tracking-tight">
                      {doctor
                        ? getDoctorDisplayName(doctor)
                        : "Consulting specialist"}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {doctor
                        ? getDoctorSpecialty(doctor)
                        : "Specialist information unavailable"}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {formatPatientDate(consultation.createdAt)}
                </span>
              </div>

              <dl className="mt-4 grid gap-3 border-t border-border pt-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Chief complaint
                  </dt>
                  <dd className="mt-1 leading-6">
                    {consultation.chiefComplaint?.trim() || "Not recorded"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-muted-foreground">
                    Diagnosis
                  </dt>
                  <dd className="mt-1 leading-6">
                    {consultation.diagnosis?.trim() || "Not recorded"}
                  </dd>
                </div>
                {consultation.notes?.trim() ? (
                  <div>
                    <dt className="text-xs font-medium text-muted-foreground">
                      Notes
                    </dt>
                    <dd className="mt-1 leading-6 text-muted-foreground">
                      {consultation.notes}
                    </dd>
                  </div>
                ) : null}
                {consultation.followUpDate ? (
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
                    <dt className="text-xs font-medium text-muted-foreground">
                      Follow-up
                    </dt>
                    <dd className="font-medium">
                      {formatPatientDate(consultation.followUpDate)}
                    </dd>
                  </div>
                ) : null}
              </dl>

              <div className="mt-4 flex justify-end border-t border-border pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={downloadingId === consultation.id}
                  onClick={() => {
                    void handleDownload(consultation.id);
                  }}
                >
                  {downloadingId === consultation.id ? (
                    <Loader2
                      className="size-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  {downloadingId === consultation.id
                    ? "Downloading..."
                    : "Download note"}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
