"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Loader2,
  RotateCcw,
  UserRound,
  Video,
  Stethoscope,
} from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import {
  AppointmentAttendanceBadge,
  AppointmentStatusBadge,
  getAppointmentStatusLabel,
  getAttendanceLabel,
  getProgressAction,
} from "@/components/operator/appointment-status";
import {
  loadOperatorQueue,
  type OperatorQueueEntry,
} from "@/components/operator/operator-data";
import { PatientRecordPanel } from "@/components/operator/patient-record-panel";
import {
  formatConsultationMode,
  formatPatientDate,
} from "@/components/patient/patient-format";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import type {
  AppointmentAttendance,
  AppointmentStatus,
} from "@/lib/api/models";
import { appointmentsService } from "@/lib/api/services/appointments.service";
import { cn } from "@/lib/utils";

type QueueFilter = "all" | AppointmentStatus;

const filterOptions: { value: QueueFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "in_progress", label: "In progress" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const statusOrder: Record<AppointmentStatus, number> = {
  in_progress: 0,
  confirmed: 1,
  pending: 2,
  completed: 3,
  cancelled: 4,
};

function getQueueSortTime(entry: OperatorQueueEntry): number {
  const slot = entry.slot;
  if (slot?.date) {
    const time = slot.startTime ? `${slot.startTime}:00` : "00:00:00";
    const parsed = new Date(`${slot.date.slice(0, 10)}T${time}Z`).getTime();
    if (!Number.isNaN(parsed)) {
      return parsed;
    }
  }

  const createdAt = new Date(entry.appointment.createdAt).getTime();
  return Number.isNaN(createdAt) ? 0 : createdAt;
}

function sortQueueEntries(entries: OperatorQueueEntry[]): OperatorQueueEntry[] {
  return [...entries].sort((first, second) => {
    const statusDifference =
      statusOrder[first.appointment.status] -
      statusOrder[second.appointment.status];

    if (statusDifference !== 0) {
      return statusDifference;
    }

    const firstTime = getQueueSortTime(first);
    const secondTime = getQueueSortTime(second);
    const isTerminal =
      first.appointment.status === "completed" ||
      first.appointment.status === "cancelled";

    return isTerminal ? secondTime - firstTime : firstTime - secondTime;
  });
}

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

export function OperatorQueueSection({
  onAppointmentUpdated,
}: {
  onAppointmentUpdated?: () => void;
}) {
  const {
    execute: loadQueue,
    status,
    data: queue,
    error,
  } = useApiAction(loadOperatorQueue);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [progressError, setProgressError] = useState<{
    appointmentId: string;
    message: string;
  } | null>(null);
  const [progressNotice, setProgressNotice] = useState<string | null>(null);

  useEffect(() => {
    void loadQueue();
  }, [loadQueue]);

  const entries = queue ?? [];
  const sortedEntries = sortQueueEntries(entries);
  const isInitialLoading =
    status === "idle" || (status === "loading" && !queue);
  const isRefreshing = status === "loading" && Boolean(queue);

  const counts = entries.reduce<Record<AppointmentStatus, number>>(
    (totals, entry) => {
      totals[entry.appointment.status] += 1;
      return totals;
    },
    { pending: 0, confirmed: 0, in_progress: 0, completed: 0, cancelled: 0 }
  );

  const filteredEntries =
    filter === "all"
      ? sortedEntries
      : sortedEntries.filter(
          (entry) => entry.appointment.status === filter
        );

  const selectedEntry =
    filteredEntries.find(
      (entry) => entry.appointment._id === selectedId
    ) ??
    filteredEntries[0] ??
    null;

  async function handleProgress(
    entry: OperatorQueueEntry,
    nextStatus: AppointmentStatus
  ) {
    if (updatingId) {
      return;
    }

    setUpdatingId(entry.appointment._id);
    setProgressError(null);
    setProgressNotice(null);

    try {
      const result = await appointmentsService.updateStatus(
        entry.appointment._id,
        { status: nextStatus }
      );

      if (!result.success) {
        setProgressError({
          appointmentId: entry.appointment._id,
          message:
            result.error.message ||
            "Unable to update this appointment. Please try again.",
        });
        return;
      }

      setProgressNotice(
        `Appointment marked ${getAppointmentStatusLabel(nextStatus)}.`
      );
      await loadQueue();
      onAppointmentUpdated?.();
    } catch (error) {
      setProgressError({
        appointmentId: entry.appointment._id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to update this appointment.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleAttendance(
    entry: OperatorQueueEntry,
    attendance: AppointmentAttendance
  ) {
    if (updatingId) {
      return;
    }

    setUpdatingId(entry.appointment._id);
    setProgressError(null);
    setProgressNotice(null);

    try {
      const result = await appointmentsService.updateAttendance(
        entry.appointment._id,
        { attendance }
      );

      if (!result.success) {
        setProgressError({
          appointmentId: entry.appointment._id,
          message:
            result.error.message ||
            "Unable to update attendance. Please try again.",
        });
        return;
      }

      setProgressNotice(
        `Patient marked ${getAttendanceLabel(attendance).toLowerCase()}.`
      );
      await loadQueue();
      onAppointmentUpdated?.();
    } catch (error) {
      setProgressError({
        appointmentId: entry.appointment._id,
        message:
          error instanceof Error
            ? error.message
            : "Unable to update attendance.",
      });
    } finally {
      setUpdatingId(null);
    }
  }

  async function handleRecordsChanged() {
    await loadQueue();
    onAppointmentUpdated?.();
  }

  return (
    <section
      aria-labelledby="operator-queue-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="operator-queue-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Patient appointment queue
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Review your patients&apos; appointments, update progress, and
              document care.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => {
            void loadQueue();
          }}
          disabled={status === "loading"}
        >
          {isRefreshing ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <RotateCcw className="size-4" aria-hidden="true" />
          )}
          {isRefreshing ? "Refreshing..." : "Refresh queue"}
        </Button>
      </div>

      {progressNotice ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{progressNotice}</p>
        </div>
      ) : null}

      {error && entries.length > 0 ? (
        <div className="mt-5">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Queue refresh failed</AlertTitle>
            <AlertDescription>
              {error.message || "Showing the last loaded queue."}
            </AlertDescription>
          </Alert>
        </div>
      ) : null}

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]"
        >
          <div className="grid gap-4">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="h-40 animate-pulse rounded-panel bg-muted"
              />
            ))}
          </div>
          <div className="h-96 animate-pulse rounded-panel bg-muted" />
          <span className="sr-only">Loading appointment queue...</span>
        </div>
      ) : error && entries.length === 0 ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load appointment queue</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadQueue();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : entries.length === 0 ? (
        <div className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-10 text-center">
          <p className="font-medium">No appointments in your queue yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Patient appointments assigned to your specialist profile will
            appear here from WeCare-Server.
          </p>
        </div>
      ) : (
        <>
          <div
            role="group"
            aria-label="Filter queue by appointment status"
            className="mt-5 flex flex-wrap gap-2"
          >
            {filterOptions.map((option) => {
              const count =
                option.value === "all"
                  ? entries.length
                  : counts[option.value];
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
                  <span className="font-mono text-xs">{count}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 grid gap-6 xl:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)]">
            <div>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-base font-semibold tracking-tight">
                  Queue
                </h3>
                <span className="font-mono text-xs text-muted-foreground">
                  {filteredEntries.length}
                </span>
              </div>

              {filteredEntries.length === 0 ? (
                <p className="mt-3 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm text-muted-foreground">
                  No appointments match this status filter.
                </p>
              ) : (
                <div className="mt-3 flex flex-col gap-4">
                  {filteredEntries.map((entry) => {
                    const { appointment, slot, patient } = entry;
                    const patientName =
                      patient?.name?.trim() ||
                      `Patient ${appointment.patient.slice(-6).toUpperCase()}`;
                    const patientImage =
                      patient?.image?.trim() || undefined;
                    const isSelected =
                      selectedEntry?.appointment._id === appointment._id;
                    const isUpdating = updatingId === appointment._id;
                    const progressAction = getProgressAction(appointment.status);
                    const ProgressIcon = progressAction?.icon;
                    const mode =
                      appointment.consultationMode ??
                      slot?.consultationMode;

                    return (
                      <article
                        key={appointment._id}
                        className={cn(
                          "rounded-panel border bg-background p-4 transition-colors",
                          isSelected
                            ? "border-brand-400 ring-2 ring-brand-100"
                            : "border-border"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <Avatar className="size-11 rounded-control border-border">
                            {patientImage ? (
                              <AvatarImage
                                src={patientImage}
                                alt={patientName}
                              />
                            ) : (
                              <AvatarFallback className="rounded-control bg-brand-100 text-xs font-semibold text-brand-800">
                                {getPatientInitials(patient?.name)}
                              </AvatarFallback>
                            )}
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <h4 className="text-sm font-semibold tracking-tight">
                                {patientName}
                              </h4>
                              <AppointmentStatusBadge
                                status={appointment.status}
                              />
                              <AppointmentAttendanceBadge
                                attendance={appointment.attendance}
                              />
                            </div>
                            <p className="mt-1 flex flex-wrap items-center gap-2 font-mono text-xs text-muted-foreground">
                              <CalendarDays
                                className="size-3.5"
                                aria-hidden="true"
                              />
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
                            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                              <span className="inline-flex items-center gap-1.5">
                                {mode === "online" ? (
                                  <Video
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <Stethoscope
                                    className="size-3.5"
                                    aria-hidden="true"
                                  />
                                )}
                                {formatConsultationMode(mode)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {appointment.reason?.trim() ||
                                  "No reason provided"}
                              </span>
                            </p>
                          </div>
                        </div>

                        {progressError?.appointmentId === appointment._id ? (
                          <div className="mt-3">
                            <FormAlert
                              title="Unable to update appointment"
                              message={progressError.message}
                            />
                          </div>
                        ) : null}

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border pt-4">
                          <Button
                            type="button"
                            variant={isSelected ? "default" : "outline"}
                            size="sm"
                            onClick={() =>
                              setSelectedId(appointment._id)
                            }
                          >
                            <UserRound
                              className="size-4"
                              aria-hidden="true"
                            />
                            View patient record
                          </Button>
                          {appointment.status !== "cancelled" &&
                          (appointment.attendance ?? "pending") !==
                            "present" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={Boolean(updatingId)}
                              onClick={() => {
                                void handleAttendance(entry, "present");
                              }}
                            >
                              <CheckCircle2
                                className="size-4"
                                aria-hidden="true"
                              />
                              {updatingId === appointment._id
                                ? "Updating..."
                                : "Mark present"}
                            </Button>
                          ) : null}
                          {appointment.status !== "cancelled" &&
                          (appointment.attendance ?? "pending") !==
                            "absent" ? (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              disabled={Boolean(updatingId)}
                              onClick={() => {
                                void handleAttendance(entry, "absent");
                              }}
                            >
                              <CircleAlert
                                className="size-4"
                                aria-hidden="true"
                              />
                              Mark absent
                            </Button>
                          ) : null}
                          {progressAction ? (
                            <Button
                              type="button"
                              variant={
                                progressAction.nextStatus === "completed"
                                  ? "default"
                                  : "outline"
                              }
                              size="sm"
                              disabled={Boolean(updatingId)}
                              onClick={() => {
                                void handleProgress(
                                  entry,
                                  progressAction.nextStatus
                                );
                              }}
                            >
                              {isUpdating ? (
                                <Loader2
                                  className="size-4 animate-spin"
                                  aria-hidden="true"
                                />
                              ) : ProgressIcon ? (
                                <ProgressIcon
                                  className="size-4"
                                  aria-hidden="true"
                                />
                              ) : null}
                              {isUpdating
                                ? "Updating..."
                                : progressAction.label}
                            </Button>
                          ) : null}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="xl:sticky xl:top-24 xl:self-start">
              {selectedEntry ? (
                <PatientRecordPanel
                  key={selectedEntry.appointment._id}
                  entry={selectedEntry}
                  onRecordsChanged={handleRecordsChanged}
                />
              ) : (
                <div className="rounded-panel border border-dashed border-border bg-background px-5 py-10 text-center text-sm text-muted-foreground">
                  Select an appointment to view the patient record.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </section>
  );
}
