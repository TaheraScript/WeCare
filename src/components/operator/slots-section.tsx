"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  CalendarPlus,
  CheckCircle2,
  CircleAlert,
  Loader2,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  X,
} from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import {
  formatConsultationMode,
  formatPatientDate,
  formatPatientMoney,
} from "@/components/patient/patient-format";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApiAction } from "@/hooks/use-api-action";
import {
  loadOperatorSlots,
} from "@/components/operator/operator-data";
import type {
  AppointmentSlot,
  ConsultationMode,
  SlotCreateInput,
  SlotStatus,
} from "@/lib/api/models";
import { slotsService } from "@/lib/api/services/slots.service";
import { cn } from "@/lib/utils";

const slotStatusConfig: Record<SlotStatus, { label: string; styles: string }> = {
  available: {
    label: "Available",
    styles: "border-brand-200 bg-brand-50 text-brand-800",
  },
  booked: {
    label: "Booked",
    styles: "border-clay-200 bg-clay-50 text-clay-800",
  },
  cancelled: {
    label: "Cancelled",
    styles: "border-destructive/30 bg-destructive/10 text-destructive",
  },
  blocked: {
    label: "Blocked",
    styles: "border-border bg-muted text-muted-foreground",
  },
};

function SlotStatusBadge({ status }: { status: SlotStatus }) {
  const config = slotStatusConfig[status];

  return (
    <Badge variant="outline" className={config.styles}>
      {config.label}
    </Badge>
  );
}

function getSlotDateInputValue(slot: AppointmentSlot): string {
  return slot.date ? slot.date.slice(0, 10) : "";
}

function getSlotFeeValue(slot: AppointmentSlot): string {
  const fee = slot.consultationFee ?? slot.doctorProfile?.consultationFee;
  return typeof fee === "number" ? String(fee) : "";
}

export function OperatorSlotsSection() {
  const {
    execute: loadSlots,
    status,
    data: slots,
    error,
  } = useApiAction(loadOperatorSlots);

  const [formMode, setFormMode] = useState<"create" | "edit" | null>(null);
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [consultationFee, setConsultationFee] = useState("");
  const [consultationMode, setConsultationMode] =
    useState<ConsultationMode>("in_person");
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<{
    slotId: string;
    message: string;
  } | null>(null);

  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    void loadSlots();
  }, [loadSlots]);

  const records = slots ?? [];
  const isInitialLoading =
    status === "idle" || (status === "loading" && !slots);
  const isRefreshing = status === "loading" && Boolean(slots);

  function resetForm() {
    setFormMode(null);
    setEditingSlotId(null);
    setDate("");
    setStartTime("");
    setEndTime("");
    setConsultationFee("");
    setConsultationMode("in_person");
    setFormError(null);
  }

  function openCreateSlot() {
    resetForm();
    setFormMode("create");
    setNotice(null);
    setDeleteTargetId(null);
    setDeleteError(null);
  }

  function openEditSlot(slot: AppointmentSlot) {
    if (slot.status !== "available") {
      return;
    }

    resetForm();
    setFormMode("edit");
    setEditingSlotId(slot.id);
    setDate(getSlotDateInputValue(slot));
    setStartTime(slot.startTime ?? "");
    setEndTime(slot.endTime ?? "");
    setConsultationFee(getSlotFeeValue(slot));
    setConsultationMode(slot.consultationMode ?? "in_person");
    setNotice(null);
    setDeleteTargetId(null);
    setDeleteError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const dateValue = date.trim();
    const startValue = startTime.trim();
    const endValue = endTime.trim();

    if (!dateValue) {
      setFormError("Choose a date for this slot.");
      return;
    }
    if (!startValue || !endValue) {
      setFormError("Start time and end time are required.");
      return;
    }
    if (endValue <= startValue) {
      setFormError("End time must be later than start time.");
      return;
    }

    const feeValue =
      consultationFee.trim() === "" ? undefined : Number(consultationFee);
    if (
      feeValue !== undefined &&
      (!Number.isFinite(feeValue) || feeValue < 0)
    ) {
      setFormError("Consultation fee must be zero or a positive number.");
      return;
    }

    const payload: SlotCreateInput = {
      date: dateValue,
      startTime: startValue,
      endTime: endValue,
      consultationMode,
      ...(feeValue !== undefined ? { consultationFee: feeValue } : {}),
    };

    setFormError(null);
    setIsSubmitting(true);

    try {
      const result =
        formMode === "edit" && editingSlotId
          ? await slotsService.update(editingSlotId, payload)
          : await slotsService.create(payload);

      if (!result.success) {
        setFormError(
          result.error.message ||
            "Unable to save this appointment slot. Please try again."
        );
        return;
      }

      const wasCreate = formMode === "create";
      resetForm();
      setNotice(
        wasCreate
          ? "Slot created successfully."
          : "Slot updated successfully."
      );
      await loadSlots();
    } catch (error) {
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to save this appointment slot."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleDelete(slotId: string) {
    if (deletingId) {
      return;
    }

    setDeletingId(slotId);
    setDeleteError(null);
    setNotice(null);

    try {
      const result = await slotsService.remove(slotId);

      if (!result.success) {
        setDeleteError({
          slotId,
          message:
            result.error.message ||
            "Unable to remove this appointment slot. Please try again.",
        });
        return;
      }

      setDeleteTargetId(null);
      if (editingSlotId === slotId) {
        resetForm();
      }
      setNotice("Slot removed successfully.");
      await loadSlots();
    } catch (error) {
      setDeleteError({
        slotId,
        message:
          error instanceof Error
            ? error.message
            : "Unable to remove this appointment slot.",
      });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <section
      aria-labelledby="operator-slots-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border pb-4">
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
            <CalendarPlus className="size-5" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="operator-slots-heading"
              className="text-lg font-semibold tracking-tight"
            >
              Available appointment slots
            </h2>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-muted-foreground">
              Create, edit, and remove your bookable schedule slots.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {isRefreshing ? (
            <span
              role="status"
              className="inline-flex items-center gap-2 text-xs text-muted-foreground"
            >
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Refreshing...
            </span>
          ) : null}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              void loadSlots();
            }}
            disabled={status === "loading"}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Refresh
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={openCreateSlot}
            disabled={formMode === "create" || isSubmitting}
          >
            <Plus className="size-4" aria-hidden="true" />
            New slot
          </Button>
        </div>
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

      {formMode ? (
        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="mt-5 rounded-panel border border-border bg-background p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                {formMode === "edit" ? "Edit appointment slot" : "Create appointment slot"}
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                {formMode === "edit"
                  ? "Update this available slot. Overlapping slots are rejected by WeCare-Server."
                  : "Add a bookable slot to your specialist schedule."}
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close slot form"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="grid gap-2">
              <Label htmlFor="operator-slot-date">Date</Label>
              <Input
                id="operator-slot-date"
                name="date"
                type="date"
                required
                value={date}
                onChange={(event) => setDate(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="operator-slot-start">Start time</Label>
              <Input
                id="operator-slot-start"
                name="startTime"
                type="time"
                required
                value={startTime}
                onChange={(event) => setStartTime(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="operator-slot-end">End time</Label>
              <Input
                id="operator-slot-end"
                name="endTime"
                type="time"
                required
                value={endTime}
                onChange={(event) => setEndTime(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="operator-slot-fee">
                Consultation fee (USD, optional)
              </Label>
              <Input
                id="operator-slot-fee"
                name="consultationFee"
                type="number"
                min={0}
                step="0.01"
                inputMode="decimal"
                placeholder="Use profile fee"
                value={consultationFee}
                onChange={(event) => setConsultationFee(event.target.value)}
                disabled={isSubmitting}
              />
            </div>
            <div className="grid gap-2 sm:col-span-2 xl:col-span-1">
              <Label htmlFor="operator-slot-mode">Consultation mode</Label>
              <Select
                value={consultationMode}
                onValueChange={(value) =>
                  setConsultationMode(value as ConsultationMode)
                }
                disabled={isSubmitting}
              >
                <SelectTrigger id="operator-slot-mode" className="w-full">
                  <SelectValue placeholder="Select mode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in_person">In person</SelectItem>
                  <SelectItem value="online">Online visit</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {formError ? (
            <div className="mt-4">
              <FormAlert
                title="Unable to save appointment slot"
                message={formError}
              />
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="size-4" aria-hidden="true" />
              )}
              {isSubmitting
                ? "Saving slot..."
                : formMode === "edit"
                  ? "Save changes"
                  : "Create slot"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={resetForm}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </form>
      ) : null}

      {isInitialLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-3"
        >
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-24 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading appointment slots...</span>
        </div>
      ) : error ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load appointment slots</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadSlots();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <div className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-10 text-center">
          <p className="font-medium">No appointment slots created yet.</p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            Create bookable slots so patients can schedule appointments with
            you.
          </p>
          <Button type="button" className="mt-4" onClick={openCreateSlot}>
            <Plus className="size-4" aria-hidden="true" />
            Create your first slot
          </Button>
        </div>
      ) : (
        <ul className="mt-5 divide-y divide-border border-t border-border">
          {records.map((slot) => {
            const isDeleting = deletingId === slot.id;
            const fee = slot.consultationFee ?? slot.doctorProfile?.consultationFee;

            return (
              <li key={slot.id} className="py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-semibold tracking-tight">
                        {formatPatientDate(slot.date)}
                      </p>
                      <SlotStatusBadge status={slot.status} />
                    </div>
                    <p className="mt-1.5 font-mono text-xs text-muted-foreground">
                      {slot.startTime} to {slot.endTime} ·{" "}
                      {formatConsultationMode(slot.consultationMode)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Fee:{" "}
                      {typeof fee === "number"
                        ? formatPatientMoney(fee, "USD")
                        : "Profile default"}
                    </p>
                  </div>

                  {slot.status === "available" ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditSlot(slot)}
                        disabled={Boolean(deletingId) || isSubmitting}
                      >
                        <Pencil className="size-4" aria-hidden="true" />
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className={cn(
                          "border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        )}
                        onClick={() => {
                          setDeleteTargetId(slot.id);
                          setDeleteError(null);
                          setNotice(null);
                        }}
                        disabled={Boolean(deletingId) || isSubmitting}
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        Delete
                      </Button>
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">
                      Only available slots can be edited or removed.
                    </p>
                  )}
                </div>

                {deleteTargetId === slot.id ? (
                  <div className="mt-3 rounded-control border border-destructive/25 bg-destructive/5 p-4">
                    <p className="text-sm font-semibold">
                      Remove this appointment slot?
                    </p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      It will be deleted from WeCare-Server and will no longer
                      be bookable.
                    </p>
                    {deleteError?.slotId === slot.id ? (
                      <div className="mt-3">
                        <FormAlert
                          title="Unable to remove slot"
                          message={deleteError.message}
                        />
                      </div>
                    ) : null}
                    <div className="mt-3 flex flex-wrap gap-2">
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          void handleDelete(slot.id);
                        }}
                        disabled={isDeleting}
                      >
                        {isDeleting ? (
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <Trash2 className="size-4" aria-hidden="true" />
                        )}
                        {isDeleting ? "Removing..." : "Confirm removal"}
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setDeleteTargetId(null);
                          setDeleteError(null);
                        }}
                        disabled={isDeleting}
                      >
                        Keep slot
                      </Button>
                    </div>
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
