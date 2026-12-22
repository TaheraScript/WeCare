"use client";

import { useEffect } from "react";
import {
  CircleAlert,
  Pill,
  RotateCcw,
  Stethoscope,
} from "lucide-react";

import {
  loadPatientPrescriptions,
  type EnrichedPrescription,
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

function medicationSummary(
  medication: EnrichedPrescription["prescription"]["medications"][number]
): string {
  return [
    medication.dosage,
    medication.frequency,
    medication.duration,
  ]
    .map((part) => part?.trim())
    .filter((part): part is string => Boolean(part))
    .join(" · ");
}

export function PatientPrescriptionsSection() {
  const {
    execute: loadPrescriptions,
    status,
    data: records,
    error,
  } = useApiAction(loadPatientPrescriptions);

  useEffect(() => {
    void loadPrescriptions();
  }, [loadPrescriptions]);

  const isLoading = status === "idle" || status === "loading";
  const prescriptions = records ?? [];

  return (
    <section
      aria-labelledby="patient-prescriptions-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start gap-3 border-b border-border pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
          <Pill className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="patient-prescriptions-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Prescriptions
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Medications and notes recorded by your care team.
          </p>
        </div>
      </div>

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-4"
        >
          <div className="h-36 animate-pulse rounded-panel bg-muted" />
          <div className="h-36 animate-pulse rounded-panel bg-muted" />
          <span className="sr-only">Loading prescriptions...</span>
        </div>
      ) : error ? (
        <div className="mt-5">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load prescriptions</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadPrescriptions();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : prescriptions.length === 0 ? (
        <p className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm leading-6 text-muted-foreground">
          No prescriptions are available yet. Prescriptions recorded by your
          specialist will appear here.
        </p>
      ) : (
        <ul className="mt-5 flex flex-col gap-4">
          {prescriptions.map(({ prescription, doctor }) => (
            <li
              key={prescription.id}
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
                        : "Prescribing specialist"}
                    </h3>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {doctor
                        ? getDoctorSpecialty(doctor)
                        : "Specialist information unavailable"}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {formatPatientDate(prescription.createdAt)}
                </span>
              </div>

              {prescription.medications.length > 0 ? (
                <ul className="mt-4 grid gap-3 border-t border-border pt-4">
                  {prescription.medications.map((medication, index) => {
                    const summary = medicationSummary(medication);

                    return (
                      <li
                        key={`${prescription.id}-${index}`}
                        className="grid gap-1 text-sm"
                      >
                        <p className="font-medium">
                          {medication.name?.trim() || "Medication"}
                        </p>
                        {summary ? (
                          <p className="text-xs text-muted-foreground">
                            {summary}
                          </p>
                        ) : null}
                        {medication.instructions?.trim() ? (
                          <p className="text-sm leading-6 text-muted-foreground">
                            {medication.instructions}
                          </p>
                        ) : null}
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-4 border-t border-border pt-4 text-sm text-muted-foreground">
                  No medications are listed for this prescription.
                </p>
              )}

              {prescription.notes?.trim() ? (
                <p className="mt-4 border-t border-border pt-4 text-sm leading-6 text-muted-foreground">
                  <span className="font-medium text-foreground">Notes:</span>{" "}
                  {prescription.notes}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
