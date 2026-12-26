"use client";

import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import type { Route } from "next";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarCheck2,
  CalendarDays,
  CheckCircle2,
  CircleAlert,
  Clock3,
  Loader2,
  MapPin,
  RotateCcw,
  Star,
  Stethoscope,
  Video,
} from "lucide-react";

import { FormAlert } from "@/components/auth/form-alert";
import {
  formatConsultationMode,
  formatPatientDate,
  formatPatientMoney,
} from "@/components/patient/patient-format";
import {
  loadPatientAppointments,
  type EnrichedAppointment,
} from "@/components/patient/patient-data";
import { InvoiceDownloadButton } from "@/components/patient/invoice-download-button";
import {
  getDoctorDisplayName,
  getDoctorSpecialty,
} from "@/components/specialists/doctor-card";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApiAction } from "@/hooks/use-api-action";
import type { AppointmentStatus } from "@/lib/api/models";
import { appointmentsService } from "@/lib/api/services/appointments.service";
import { paymentsService } from "@/lib/api/services/payments.service";
import {
  redirectToStripeCheckout,
  savePaymentReturnHints,
} from "@/lib/payment-return-hints";
import { cn } from "@/lib/utils";

const appointmentStatusConfig: Record<
  AppointmentStatus,
  { label: string; icon: typeof Clock3; styles: string }
> = {
  pending: {
    label: "Pending",
    icon: Clock3,
    styles: "border-clay-200 bg-clay-50 text-clay-800",
  },
  confirmed: {
    label: "Confirmed",
    icon: BadgeCheck,
    styles: "border-brand-200 bg-brand-50 text-brand-800",
  },
  in_progress: {
    label: "In progress",
    icon: CalendarCheck2,
    styles: "border-brand-300 bg-brand-100 text-brand-900",
  },
  completed: {
    label: "Completed",
    icon: CheckCircle2,
    styles: "border-border bg-secondary text-secondary-foreground",
  },
  cancelled: {
    label: "Cancelled",
    icon: CircleAlert,
    styles: "border-destructive/30 bg-destructive/10 text-destructive",
  },
};

const UPCOMING_STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
  "in_progress",
];

const CANCELLABLE_STATUSES: AppointmentStatus[] = [
  "pending",
  "confirmed",
];

function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  const config = appointmentStatusConfig[status];
  const Icon = config.icon;

  return (
    <Badge variant="outline" className={cn(config.styles)}>
      <Icon aria-hidden="true" />
      {config.label}
    </Badge>
  );
}

function getAppointmentSortTime(entry: EnrichedAppointment): number {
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

export function PatientAppointmentsSection() {
  const {
    execute: loadAppointments,
    status,
    data: entries,
    error,
  } = useApiAction(loadPatientAppointments);

  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [cancelNotice, setCancelNotice] = useState<string | null>(null);

  const [feedbackTargetId, setFeedbackTargetId] = useState<string | null>(
    null
  );
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackText, setFeedbackText] = useState("");
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [feedbackSubmittingId, setFeedbackSubmittingId] = useState<
    string | null
  >(null);
  const [feedbackNotice, setFeedbackNotice] = useState<string | null>(null);

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  const isLoading = status === "idle" || status === "loading";
  const allEntries = entries ?? [];
  const upcoming = allEntries
    .filter((entry) =>
      UPCOMING_STATUSES.includes(entry.appointment.status)
    )
    .sort(
      (a, b) => getAppointmentSortTime(a) - getAppointmentSortTime(b)
    );
  const completed = allEntries
    .filter((entry) => entry.appointment.status === "completed")
    .sort(
      (a, b) => getAppointmentSortTime(b) - getAppointmentSortTime(a)
    );
  const cancelled = allEntries
    .filter((entry) => entry.appointment.status === "cancelled")
    .sort(
      (a, b) => getAppointmentSortTime(b) - getAppointmentSortTime(a)
    );

  function openCancelPanel(entry: EnrichedAppointment) {
    setCancelTargetId(entry.appointment._id);
    setCancelReason("");
    setCancelError(null);
    setCancelNotice(null);
  }

  function closeCancelPanel() {
    if (cancellingId) {
      return;
    }

    setCancelTargetId(null);
    setCancelReason("");
    setCancelError(null);
  }

  function openFeedbackPanel(entry: EnrichedAppointment) {
    const { appointment } = entry;
    setFeedbackTargetId(appointment._id);
    setFeedbackRating(
      typeof appointment.rating === "number" ? appointment.rating : 0
    );
    setFeedbackText(appointment.feedback ?? "");
    setFeedbackError(null);
    setFeedbackNotice(null);
    setCancelTargetId(null);
  }

  function closeFeedbackPanel() {
    if (feedbackSubmittingId) {
      return;
    }

    setFeedbackTargetId(null);
    setFeedbackError(null);
  }

  async function handleSubmitFeedback(
    event: FormEvent<HTMLFormElement>,
    appointmentId: string
  ) {
    event.preventDefault();
    if (feedbackSubmittingId) {
      return;
    }

    if (feedbackRating < 1 || feedbackRating > 5) {
      setFeedbackError("Select a rating from 1 to 5 stars.");
      return;
    }

    if (feedbackText.trim().length > 1000) {
      setFeedbackError("Feedback must be 1000 characters or fewer.");
      return;
    }

    setFeedbackError(null);
    setFeedbackSubmittingId(appointmentId);

    try {
      const result = await appointmentsService.submitFeedback(appointmentId, {
        rating: feedbackRating,
        feedback: feedbackText.trim(),
      });

      if (!result.success) {
        setFeedbackError(
          result.error.message ||
            "Unable to submit feedback. Please try again."
        );
        return;
      }

      setFeedbackTargetId(null);
      setFeedbackRating(0);
      setFeedbackText("");
      setFeedbackNotice(
        "Thank you — your feedback has been shared with WeCare."
      );
      await loadAppointments();
    } catch (error) {
      setFeedbackError(
        error instanceof Error
          ? error.message
          : "Unable to submit feedback."
      );
    } finally {
      setFeedbackSubmittingId(null);
    }
  }

  async function handleCancel(
    event: FormEvent<HTMLFormElement>,
    appointmentId: string
  ) {
    event.preventDefault();
    if (cancellingId) {
      return;
    }

    if (cancelReason.trim().length > 1000) {
      setCancelError("Cancellation reason must be 1000 characters or fewer.");
      return;
    }

    setCancelError(null);
    setCancellingId(appointmentId);

    try {
      const result = await appointmentsService.cancel(appointmentId, {
        cancellationReason: cancelReason.trim() || undefined,
      });

      if (!result.success) {
        setCancelError(
          result.error.message ||
            "Unable to cancel this appointment. Please try again."
        );
        return;
      }

      setCancelTargetId(null);
      setCancelReason("");
      setCancelNotice("Appointment cancelled successfully.");
      await loadAppointments();
    } catch (error) {
      setCancelError(
        error instanceof Error
          ? error.message
          : "Unable to cancel this appointment."
      );
    } finally {
      setCancellingId(null);
    }
  }

  async function handlePay(appointmentId: string) {
    if (payingId) {
      return;
    }

    setPayingId(appointmentId);
    try {
      const result = await paymentsService.createCheckout({ appointmentId });

      if (!result.success) {
        toast.error(
          result.error.message || "Unable to start Stripe Checkout."
        );
        return;
      }

      if (!result.data.checkoutUrl) {
        toast.error(
          "WeCare-Server did not return a Stripe Checkout URL for this appointment."
        );
        return;
      }

      savePaymentReturnHints({
        appointmentId,
        paymentId: result.data.payment.id,
        sessionId: result.data.sessionId ?? undefined,
      });

      if (!redirectToStripeCheckout(result.data.checkoutUrl)) {
        toast.error(
          "The Stripe Checkout URL returned by WeCare-Server was not valid."
        );
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to start Stripe Checkout."
      );
    } finally {
      setPayingId(null);
    }
  }
  function renderAppointmentCard(entry: EnrichedAppointment) {
    const { appointment, doctor, slot } = entry;
    const doctorName = doctor
      ? getDoctorDisplayName(doctor)
      : "Specialist information unavailable";
    const specialty = doctor
      ? getDoctorSpecialty(doctor)
      : "Specialty not listed";
    const department = doctor?.department?.name?.trim();
    const location =
      doctor?.location?.trim() || slot?.doctorProfile?.location?.trim();
    const consultationMode =
      appointment.consultationMode ?? slot?.consultationMode;
    const consultationFee =
      appointment.consultationFee ??
      slot?.consultationFee ??
      doctor?.consultationFee;
    const cancellable = CANCELLABLE_STATUSES.includes(appointment.status);
    const isPaid = entry.payment?.status === "paid";
    const isCancellingThis = cancellingId === appointment._id;

    return (
      <article
        key={appointment._id}
        className="rounded-panel border border-border bg-background p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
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
            <h3 className="mt-1.5 text-base font-semibold tracking-tight">
              {doctorName}
            </h3>
            <p className="mt-0.5 text-sm text-muted-foreground">
              {specialty}
              {department ? ` · ${department}` : ""}
            </p>
          </div>
          <AppointmentStatusBadge status={appointment.status} />
        </div>

        <dl className="mt-4 grid gap-2.5 border-t border-border pt-4 text-sm sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              <MapPin className="size-4" aria-hidden="true" />
              Location
            </dt>
            <dd className="text-right font-medium">
              {location || "Not listed"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              {consultationMode === "online" ? (
                <Video className="size-4" aria-hidden="true" />
              ) : (
                <Stethoscope className="size-4" aria-hidden="true" />
              )}
              Consultation
            </dt>
            <dd className="text-right font-medium">
              {formatConsultationMode(consultationMode)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              Fee
            </dt>
            <dd className="text-right font-medium">
              {typeof consultationFee === "number"
                ? formatPatientMoney(consultationFee, "USD")
                : "Not listed"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="flex items-center gap-2 text-muted-foreground">
              Reason
            </dt>
            <dd className="max-w-56 text-right font-medium">
              {appointment.reason?.trim() || "Not provided"}
            </dd>
          </div>
        </dl>

        {appointment.cancellationReason?.trim() ? (
          <p className="mt-3 border-t border-border pt-3 text-xs leading-5 text-muted-foreground">
            Cancellation reason: {appointment.cancellationReason}
          </p>
        ) : null}

        {cancellable ? (
          <div className="mt-4 border-t border-border pt-4">
            {cancelTargetId === appointment._id ? (
              <form
                onSubmit={(event) =>
                  void handleCancel(event, appointment._id)
                }
                className="rounded-control border border-destructive/25 bg-destructive/5 p-4"
              >
                <p className="text-sm font-semibold">
                  Cancel this appointment?
                </p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">
                  The slot will be released back to the specialist after
                  WeCare-Server confirms the cancellation.
                </p>
                <div className="mt-3 grid gap-2">
                  <Label htmlFor={`cancel-reason-${appointment._id}`}>
                    Reason (optional)
                  </Label>
                  <Textarea
                    id={`cancel-reason-${appointment._id}`}
                    name="cancellationReason"
                    rows={2}
                    maxLength={1000}
                    placeholder="Share a short reason for the care team."
                    value={cancelReason}
                    onChange={(event) => setCancelReason(event.target.value)}
                    disabled={isCancellingThis}
                  />
                </div>
                {cancelError ? (
                  <div className="mt-3">
                    <FormAlert
                      title="Unable to cancel appointment"
                      message={cancelError}
                    />
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="submit"
                    variant="destructive"
                    size="sm"
                    disabled={isCancellingThis}
                  >
                    {isCancellingThis ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <CircleAlert className="size-4" aria-hidden="true" />
                    )}
                    {isCancellingThis
                      ? "Cancelling..."
                      : "Confirm cancellation"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={isCancellingThis}
                    onClick={closeCancelPanel}
                  >
                    Keep appointment
                  </Button>
                </div>
              </form>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs leading-5 text-muted-foreground">
                  Pending and confirmed appointments can be cancelled.
                </p>
                <div className="flex flex-wrap gap-2">
                  {!isPaid ? (
                    <Button
                      type="button"
                      size="sm"
                      disabled={payingId === appointment._id}
                      onClick={() => void handlePay(appointment._id)}
                    >
                      {payingId === appointment._id
                        ? "Opening checkout..."
                        : "Pay now"}
                    </Button>
                  ) : null}
                  {isPaid ? (
                    <InvoiceDownloadButton
                      appointmentId={appointment._id}
                      label="Invoice PDF"
                    />
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => openCancelPanel(entry)}
                  >
                    Cancel appointment
                  </Button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <p className="max-w-sm text-xs leading-5 text-muted-foreground">
              {isPaid
                ? "Download your consultation invoice for this paid appointment."
                : "Download your consultation invoice once WeCare-Server confirms payment."}
            </p>
            {isPaid ? (
              <InvoiceDownloadButton
                appointmentId={appointment._id}
                label="Invoice PDF"
              />
            ) : null}
          </div>
        )}

        {appointment.status === "completed" ? (
          <div className="mt-4 border-t border-border pt-4">
            {feedbackTargetId === appointment._id ? (
              <form
                onSubmit={(event) =>
                  void handleSubmitFeedback(event, appointment._id)
                }
                className="rounded-control border border-border bg-background p-4"
              >
                <p className="text-sm font-semibold">Rate your consultation</p>
                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                  Share a rating and optional testimonial about your visit.
                </p>
                <div
                  role="radiogroup"
                  aria-label="Consultation rating"
                  className="mt-3 flex items-center gap-1"
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      role="radio"
                      aria-checked={feedbackRating === star}
                      aria-label={`${star} star${star === 1 ? "" : "s"}`}
                      disabled={feedbackSubmittingId === appointment._id}
                      onClick={() => setFeedbackRating(star)}
                      className="rounded-control p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring disabled:opacity-50"
                    >
                      <Star
                        className={cn(
                          "size-6 transition-colors",
                          star <= feedbackRating
                            ? "fill-clay-500 text-clay-500"
                            : "text-muted-foreground/40"
                        )}
                        aria-hidden="true"
                      />
                    </button>
                  ))}
                  <span className="ml-1 text-xs text-muted-foreground">
                    {feedbackRating > 0
                      ? `${feedbackRating}/5`
                      : "Select a rating"}
                  </span>
                </div>
                <div className="mt-3 grid gap-2">
                  <Label htmlFor={`feedback-text-${appointment._id}`}>
                    Testimonial (optional)
                  </Label>
                  <Textarea
                    id={`feedback-text-${appointment._id}`}
                    name="feedback"
                    rows={3}
                    maxLength={1000}
                    placeholder="Describe your experience with the specialist and care team."
                    value={feedbackText}
                    onChange={(event) => setFeedbackText(event.target.value)}
                    disabled={feedbackSubmittingId === appointment._id}
                  />
                </div>
                {feedbackError ? (
                  <div className="mt-3">
                    <FormAlert
                      title="Unable to submit feedback"
                      message={feedbackError}
                    />
                  </div>
                ) : null}
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={feedbackSubmittingId === appointment._id}
                  >
                    {feedbackSubmittingId === appointment._id ? (
                      <Loader2
                        className="size-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Star className="size-4" aria-hidden="true" />
                    )}
                    {feedbackSubmittingId === appointment._id
                      ? "Submitting..."
                      : "Submit feedback"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={feedbackSubmittingId === appointment._id}
                    onClick={closeFeedbackPanel}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : typeof appointment.rating === "number" &&
              appointment.rating > 0 ? (
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold">Your feedback</p>
                  <div
                    className="mt-1 flex items-center gap-1"
                    aria-label={`Rated ${appointment.rating} out of 5 stars`}
                  >
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "size-4",
                          star <= appointment.rating!
                            ? "fill-clay-500 text-clay-500"
                            : "text-muted-foreground/40"
                        )}
                        aria-hidden="true"
                      />
                    ))}
                    <span className="ml-1 text-xs text-muted-foreground">
                      {appointment.rating}/5
                    </span>
                  </div>
                  {appointment.feedback?.trim() ? (
                    <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                      &ldquo;{appointment.feedback}&rdquo;
                    </p>
                  ) : null}
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openFeedbackPanel(entry)}
                >
                  Update feedback
                </Button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="max-w-md text-xs leading-5 text-muted-foreground">
                  How was your consultation? Rate this visit and optionally
                  share a testimonial for other patients.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openFeedbackPanel(entry)}
                >
                  <Star className="size-4" aria-hidden="true" />
                  Rate visit
                </Button>
              </div>
            )}
          </div>
        ) : null}
      </article>
    );
  }

  return (
    <section
      aria-labelledby="patient-appointments-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-border pb-4">
        <div>
          <h2
            id="patient-appointments-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Appointments
          </h2>
          <p className="mt-1.5 max-w-xl text-sm leading-6 text-muted-foreground">
            Your upcoming visits and completed care history.
          </p>
        </div>
        <Button asChild variant="outline" size="sm">
          <Link href="/specialists">Find a specialist</Link>
        </Button>
      </div>

      {cancelNotice || feedbackNotice ? (
        <div
          role="status"
          className="mt-5 flex items-start gap-2 rounded-panel border border-brand-200 bg-brand-50 px-4 py-3 text-sm text-brand-800"
        >
          <CheckCircle2
            className="mt-0.5 size-4 shrink-0"
            aria-hidden="true"
          />
          <p>{feedbackNotice ?? cancelNotice}</p>
        </div>
      ) : null}

      {isLoading ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-5 grid gap-4"
        >
          {Array.from({ length: 2 }).map((_, index) => (
            <div
              key={index}
              className="h-52 animate-pulse rounded-panel bg-muted"
            />
          ))}
          <span className="sr-only">Loading appointments...</span>
        </div>
      ) : error ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load appointments</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadAppointments();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : (
        <div className="mt-5 flex flex-col gap-8">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold tracking-tight">
                Upcoming appointments
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {upcoming.length}
              </span>
            </div>
            {upcoming.length > 0 ? (
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                {upcoming.map(renderAppointmentCard)}
              </div>
            ) : (
              <div className="mt-3 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-center">
                <p className="font-medium">No upcoming appointments.</p>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                  Choose a verified specialist and book an available slot when
                  you are ready.
                </p>
                <Button asChild variant="outline" className="mt-4">
                  <Link
                    href={"/specialists" as Route}
                  >
                    Browse specialists
                  </Link>
                </Button>
              </div>
            )}
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-semibold tracking-tight">
                Completed appointments
              </h3>
              <span className="font-mono text-xs text-muted-foreground">
                {completed.length}
              </span>
            </div>
            {completed.length > 0 ? (
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                {completed.map(renderAppointmentCard)}
              </div>
            ) : (
              <p className="mt-3 rounded-panel border border-dashed border-border bg-background px-5 py-6 text-sm text-muted-foreground">
                Completed appointments will appear here after a visit is
                finished.
              </p>
            )}
          </div>

          {cancelled.length > 0 ? (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold tracking-tight">
                  Cancelled appointments
                </h3>
                <span className="font-mono text-xs text-muted-foreground">
                  {cancelled.length}
                </span>
              </div>
              <div className="mt-3 grid gap-4 lg:grid-cols-2">
                {cancelled.map(renderAppointmentCard)}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}
