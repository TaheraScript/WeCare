"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import {
  Activity,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileText,
  History,
  Loader2,
  Pill,
  Stethoscope,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";

import { AppointmentStatusBadge } from "@/components/operator/appointment-status";
import {
  ConsultationNoteForm,
  PrescriptionForm,
} from "@/components/operator/clinical-forms";
import type { OperatorQueueEntry } from "@/components/operator/operator-data";
import {
  formatConsultationMode,
  formatPatientDate,
  formatPatientMoney,
} from "@/components/patient/patient-format";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  ConsultationNote,
  Prescription,
} from "@/lib/api/models";
import { consultationsService } from "@/lib/api/services/consultations.service";
import { cn } from "@/lib/utils";

function getPatientInitials(name: string | null | undefined): string {
  const trimmed = name?.trim();
  if (!trimmed) {
    return "PT";
  }

  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }

  return trimmed.slice(0, 2).toUpperCase();
}

function formatGenderLabel(gender: string | null | undefined): string {
  if (!gender) {
    return "Not listed";
  }

  return gender
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatText(value: string | null | undefined, fallback = "Not listed") {
  return value?.trim() || fallback;
}

function RecordedConsultation({
  consultation,
}: {
  consultation: ConsultationNote;
}) {
  const [isDownloading, setIsDownloading] = useState(false);

  async function handleDownload() {
    if (isDownloading) {
      return;
    }

    setIsDownloading(true);
    try {
      const result = await consultationsService.download(consultation.id);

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
      anchor.download = `consultation-note-${consultation.id}.txt`;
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
      setIsDownloading(false);
    }
  }

  return (
    <div className="rounded-panel border border-brand-200 bg-brand-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge
          variant="outline"
          className="border-brand-200 bg-brand-50 text-brand-800"
        >
          <CheckCircle2 aria-hidden="true" />
          Consultation note recorded
        </Badge>
        <span className="font-mono text-xs text-muted-foreground">
          {formatPatientDate(consultation.createdAt)}
        </span>
      </div>
      <dl className="mt-3 grid gap-3 text-sm">
        {consultation.chiefComplaint?.trim() ? (
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Chief complaint
            </dt>
            <dd className="mt-1 leading-6">{consultation.chiefComplaint}</dd>
          </div>
        ) : null}
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Diagnosis
          </dt>
          <dd className="mt-1 font-medium leading-6">
            {formatText(consultation.diagnosis, "Not recorded")}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Notes</dt>
          <dd className="mt-1 leading-6 text-muted-foreground">
            {formatText(consultation.notes, "Not recorded")}
          </dd>
        </div>
        {consultation.followUpDate ? (
          <div>
            <dt className="text-xs font-medium text-muted-foreground">
              Follow-up
            </dt>
            <dd className="mt-1 font-medium">
              {formatPatientDate(consultation.followUpDate)}
            </dd>
          </div>
        ) : null}
      </dl>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-brand-200/70 pt-3">
        <p className="text-xs text-muted-foreground">
          A consultation note already exists for this appointment.
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={isDownloading}
          onClick={() => {
            void handleDownload();
          }}
        >
          {isDownloading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <Download className="size-4" aria-hidden="true" />
          )}
          {isDownloading ? "Downloading..." : "Download note"}
        </Button>
      </div>
    </div>
  );
}

function RecordedPrescription({
  prescription,
}: {
  prescription: Prescription;
}) {
  return (
    <div className="rounded-panel border border-brand-200 bg-brand-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Badge
          variant="outline"
          className="border-brand-200 bg-brand-50 text-brand-800"
        >
          <CheckCircle2 aria-hidden="true" />
          Prescription recorded
        </Badge>
        <span className="font-mono text-xs text-muted-foreground">
          {formatPatientDate(prescription.createdAt)}
        </span>
      </div>

      {prescription.medications.length > 0 ? (
        <ul className="mt-3 grid gap-3">
          {prescription.medications.map((medication, index) => (
            <li
              key={`${prescription.id}-${index}`}
              className="border-b border-brand-200/70 pb-3 text-sm last:border-b-0 last:pb-0"
            >
              <p className="font-medium">
                {formatText(medication.name, "Medication")}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {[
                  medication.dosage,
                  medication.frequency,
                  medication.duration,
                ]
                  .map((part) => part?.trim())
                  .filter(Boolean)
                  .join(" · ") || "Dosage details not listed"}
              </p>
              {medication.instructions?.trim() ? (
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  {medication.instructions}
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm text-muted-foreground">
          No medications listed.
        </p>
      )}

      {prescription.notes?.trim() ? (
        <p className="mt-3 border-t border-brand-200/70 pt-3 text-sm leading-6 text-muted-foreground">
          <span className="font-medium text-foreground">Notes:</span>{" "}
          {prescription.notes}
        </p>
      ) : null}

      <p className="mt-3 border-t border-brand-200/70 pt-3 text-xs text-muted-foreground">
        A prescription already exists for this appointment.
      </p>
    </div>
  );
}

export function PatientRecordPanel({
  entry,
  onRecordsChanged,
}: {
  entry: OperatorQueueEntry;
  onRecordsChanged: () => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<"consultation" | "prescription">(
    "consultation"
  );
  const [recordNotice, setRecordNotice] = useState<string | null>(null);
  const consultationTabRef = useRef<HTMLButtonElement>(null);
  const prescriptionTabRef = useRef<HTMLButtonElement>(null);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
      event.preventDefault();
      const nextTab =
        activeTab === "consultation" ? "prescription" : "consultation";
      setActiveTab(nextTab);
      (
        nextTab === "consultation"
          ? consultationTabRef
          : prescriptionTabRef
      ).current?.focus();
      return;
    }

    if (event.key === "Home") {
      event.preventDefault();
      setActiveTab("consultation");
      consultationTabRef.current?.focus();
      return;
    }

    if (event.key === "End") {
      event.preventDefault();
      setActiveTab("prescription");
      prescriptionTabRef.current?.focus();
    }
  }

  const { appointment, slot, patient, history, historyError } = entry;
  const patientName = patient?.name?.trim() || "Patient name unavailable";
  const patientImage = patient?.image?.trim() || undefined;
  const existingConsultation =
    history?.consultations.find(
      (consultation) => consultation.appointment === appointment._id
    ) ?? null;
  const existingPrescription =
    history?.prescriptions.find(
      (prescription) => prescription.appointment === appointment._id
    ) ?? null;
  const symptomLogs = history?.symptomLogs ?? [];
  const consultations = history?.consultations ?? [];
  const prescriptions = history?.prescriptions ?? [];
  const appointmentHistory = history?.appointments ?? [];
  const consultationFee =
    appointment.consultationFee ??
    slot?.consultationFee ??
    slot?.doctorProfile?.consultationFee;
  const isCancelled = appointment.status === "cancelled";

  async function handleCreated(message: string) {
    setRecordNotice(message);
    await onRecordsChanged();
  }

  return (
    <section
      aria-labelledby="operator-patient-record-heading"
      className="rounded-panel border border-border bg-card p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2
            id="operator-patient-record-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Patient record
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Appointment details, medical history, and clinical documentation.
          </p>
        </div>
        <AppointmentStatusBadge status={appointment.status} />
      </div>

      <div className="mt-4 rounded-panel border border-border bg-background p-4">
        <p className="flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
          <CalendarDays className="size-3.5" aria-hidden="true" />
          {slot
            ? formatPatientDate(slot.date)
            : formatPatientDate(appointment.createdAt)}
          {slot ? (
            <>
              <span aria-hidden="true">·</span>
              <span>
                {slot.startTime} to {slot.endTime}
              </span>
            </>
          ) : null}
        </p>
        <h3 className="mt-2 text-base font-semibold tracking-tight">
          {patientName}
        </h3>
        <dl className="mt-3 grid gap-2.5 border-t border-border pt-3 text-sm sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Activity className="size-4" aria-hidden="true" />
              Reason
            </dt>
            <dd className="max-w-56 text-right font-medium">
              {formatText(appointment.reason, "Not provided")}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <Stethoscope className="size-4" aria-hidden="true" />
              Mode
            </dt>
            <dd className="text-right font-medium">
              {formatConsultationMode(
                appointment.consultationMode ?? slot?.consultationMode
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Fee</dt>
            <dd className="text-right font-medium">
              {typeof consultationFee === "number"
                ? formatPatientMoney(consultationFee, "USD")
                : "Not listed"}
            </dd>
          </div>
          {appointment.cancellationReason?.trim() ? (
            <div className="flex items-center justify-between gap-3">
              <dt className="text-muted-foreground">Cancellation reason</dt>
              <dd className="max-w-56 text-right font-medium">
                {appointment.cancellationReason}
              </dd>
            </div>
          ) : null}
        </dl>
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <div className="flex items-start gap-3">
          <Avatar className="size-12 rounded-control border-border">
            {patientImage ? (
              <AvatarImage src={patientImage} alt={patientName} />
            ) : (
              <AvatarFallback className="rounded-control bg-brand-100 text-sm font-semibold text-brand-800">
                {getPatientInitials(patient?.name)}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="min-w-0">
            <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              <UserRound className="size-3.5" aria-hidden="true" />
              Patient information
            </p>
            <h3 className="mt-1 text-base font-semibold tracking-tight">
              {patientName}
            </h3>
          </div>
        </div>

        {history ? (
          <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Email
              </dt>
              <dd className="mt-0.5 break-words font-medium">
                {formatText(patient?.email)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Phone
              </dt>
              <dd className="mt-0.5 font-medium">
                {formatText(patient?.phone)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Gender
              </dt>
              <dd className="mt-0.5 font-medium">
                {formatGenderLabel(patient?.gender)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-muted-foreground">
                Date of birth
              </dt>
              <dd className="mt-0.5 font-medium">
                {patient?.dateOfBirth
                  ? formatPatientDate(patient.dateOfBirth)
                  : "Not listed"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-medium text-muted-foreground">
                Address
              </dt>
              <dd className="mt-0.5 font-medium">
                {formatText(patient?.address)}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-3 rounded-panel border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground">
            Patient history could not be loaded from WeCare-Server for this
            appointment.
            {historyError ? ` ${historyError}` : ""}
          </p>
        )}
      </div>

      <div className="mt-5 border-t border-border pt-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold tracking-tight">
            Symptom logs
          </h3>
          <span className="font-mono text-xs text-muted-foreground">
            {symptomLogs.length}
          </span>
        </div>
        {symptomLogs.length === 0 ? (
          <p className="mt-3 rounded-panel border border-dashed border-border bg-background px-4 py-4 text-sm text-muted-foreground">
            No symptom logs recorded for this patient.
          </p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2.5">
            {symptomLogs.map((log, index) => (
              <li
                key={
                  log.consultationId ??
                  log.appointmentId ??
                  `symptom-log-${index}`
                }
                className="rounded-panel border border-border bg-background p-3.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Badge
                    variant="secondary"
                    className="font-normal capitalize"
                  >
                    {log.source === "consultation"
                      ? "Consultation"
                      : "Appointment reason"}
                  </Badge>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {formatPatientDate(log.createdAt)}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6">
                  {formatText(log.symptoms, "No symptoms recorded")}
                </p>
                {log.diagnosis?.trim() ? (
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Diagnosis: {log.diagnosis}
                  </p>
                ) : null}
                {log.source === "appointment" && log.status ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Appointment status:{" "}
                    {String(log.status).replace(/_/g, " ")}
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>

      <details className="mt-5 border-t border-border pt-4">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 rounded-control text-sm font-semibold tracking-tight outline-none focus-visible:ring-3 focus-visible:ring-ring">
          <span className="flex items-center gap-2">
            <History className="size-4 text-brand-700" aria-hidden="true" />
            Medical history
          </span>
          <span className="font-mono text-xs font-normal text-muted-foreground">
            {consultations.length} notes · {prescriptions.length} prescriptions
          </span>
        </summary>

        <div className="mt-4 grid gap-5">
          <div>
            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Consultation notes
            </h4>
            {consultations.length === 0 ? (
              <p className="mt-2 rounded-panel border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground">
                No consultation notes recorded.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2.5">
                {consultations.map((consultation) => (
                  <li
                    key={consultation.id}
                    className="rounded-panel border border-border bg-background p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="text-sm font-medium">
                        {formatText(consultation.diagnosis, "No diagnosis")}
                      </p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {formatPatientDate(consultation.createdAt)}
                      </span>
                    </div>
                    {consultation.chiefComplaint?.trim() ? (
                      <p className="mt-1 text-xs leading-5 text-muted-foreground">
                        Complaint: {consultation.chiefComplaint}
                      </p>
                    ) : null}
                    {consultation.notes?.trim() ? (
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {consultation.notes}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Prescriptions
            </h4>
            {prescriptions.length === 0 ? (
              <p className="mt-2 rounded-panel border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground">
                No prescriptions recorded.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2.5">
                {prescriptions.map((prescription) => (
                  <li
                    key={prescription.id}
                    className="rounded-panel border border-border bg-background p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <p className="flex items-center gap-2 text-sm font-medium">
                        <Pill className="size-4 text-brand-700" aria-hidden="true" />
                        {prescription.medications.length > 0
                          ? prescription.medications
                              .map((medication) =>
                                formatText(medication.name, "Medication")
                              )
                              .join(", ")
                          : "No medications listed"}
                      </p>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {formatPatientDate(prescription.createdAt)}
                      </span>
                    </div>
                    {prescription.notes?.trim() ? (
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        {prescription.notes}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h4 className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Appointment history
            </h4>
            {appointmentHistory.length === 0 ? (
              <p className="mt-2 rounded-panel border border-dashed border-border bg-background px-4 py-3 text-sm text-muted-foreground">
                No appointment history recorded.
              </p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {appointmentHistory.map((item) => (
                  <li
                    key={item._id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-panel border border-border bg-background px-3.5 py-2.5 text-sm"
                  >
                    <span className="text-muted-foreground">
                      {formatPatientDate(item.createdAt)}
                      {item.reason?.trim() ? ` · ${item.reason}` : ""}
                    </span>
                    <AppointmentStatusBadge status={item.status} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </details>

      <div className="mt-5 border-t border-border pt-4">
        <h3 className="text-base font-semibold tracking-tight">
          Clinical documentation
        </h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          Create a consultation note or digital prescription for this
          appointment.
        </p>

        {recordNotice ? (
          <div
            role="status"
            className="mt-3 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
          >
            <CheckCircle2
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            <p>{recordNotice}</p>
          </div>
        ) : null}

        <div
          role="tablist"
          aria-label="Clinical documentation type"
          className="mt-3 grid gap-2 sm:grid-cols-2"
        >
          <button
            ref={consultationTabRef}
            type="button"
            role="tab"
            id="operator-consultation-tab"
            aria-selected={activeTab === "consultation"}
            aria-controls="operator-consultation-panel"
            tabIndex={activeTab === "consultation" ? 0 : -1}
            onClick={() => setActiveTab("consultation")}
            onKeyDown={handleTabKeyDown}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-control border px-3.5 py-2.5 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
              activeTab === "consultation"
                ? "border-brand-300 bg-brand-50 text-brand-900"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            )}
          >
            <ClipboardCheck className="size-4" aria-hidden="true" />
            Consultation note
          </button>
          <button
            ref={prescriptionTabRef}
            type="button"
            role="tab"
            id="operator-prescription-tab"
            aria-selected={activeTab === "prescription"}
            aria-controls="operator-prescription-panel"
            tabIndex={activeTab === "prescription" ? 0 : -1}
            onClick={() => setActiveTab("prescription")}
            onKeyDown={handleTabKeyDown}
            className={cn(
              "flex min-h-11 items-center gap-2 rounded-control border px-3.5 py-2.5 text-left text-sm font-medium transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring",
              activeTab === "prescription"
                ? "border-brand-300 bg-brand-50 text-brand-900"
                : "border-border bg-background text-muted-foreground hover:bg-muted"
            )}
          >
            <Pill className="size-4" aria-hidden="true" />
            Prescription
          </button>
        </div>

        {activeTab === "consultation" ? (
          <div
            id="operator-consultation-panel"
            role="tabpanel"
            aria-labelledby="operator-consultation-tab"
            className="mt-4"
          >
            {existingConsultation ? (
              <RecordedConsultation consultation={existingConsultation} />
            ) : isCancelled ? (
              <p className="rounded-panel border border-dashed border-border bg-background px-4 py-4 text-sm text-muted-foreground">
                Clinical records cannot be added to a cancelled appointment.
              </p>
            ) : (
              <ConsultationNoteForm
                appointmentId={appointment._id}
                onCreated={handleCreated}
              />
            )}
          </div>
        ) : (
          <div
            id="operator-prescription-panel"
            role="tabpanel"
            aria-labelledby="operator-prescription-tab"
            className="mt-4"
          >
            {existingPrescription ? (
              <RecordedPrescription prescription={existingPrescription} />
            ) : isCancelled ? (
              <p className="rounded-panel border border-dashed border-border bg-background px-4 py-4 text-sm text-muted-foreground">
                Clinical records cannot be added to a cancelled appointment.
              </p>
            ) : (
              <PrescriptionForm
                appointmentId={appointment._id}
                onCreated={handleCreated}
              />
            )}
          </div>
        )}

        <p className="mt-4 flex items-start gap-2 text-xs leading-5 text-muted-foreground">
          <FileText className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
          Clinical records are visible to the patient after the server confirms
          the save.
        </p>
      </div>
    </section>
  );
}
