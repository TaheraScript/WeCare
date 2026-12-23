"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { Route } from "next";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck2,
  CheckCircle2,
  CircleAlert,
  Clock3,
  CreditCard,
  Loader2,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Stethoscope,
} from "lucide-react";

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
import type {
  Appointment,
  AppointmentSlot,
  DoctorVerificationStatus,
} from "@/lib/api/models";
import { appointmentsService } from "@/lib/api/services/appointments.service";
import { doctorsService } from "@/lib/api/services/doctors.service";
import { paymentsService } from "@/lib/api/services/payments.service";
import { slotsService } from "@/lib/api/services/slots.service";
import {
  redirectToStripeCheckout,
  savePaymentReturnHints,
} from "@/lib/payment-return-hints";
import { cn } from "@/lib/utils";

function formatSlotDate(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

type ConsultationModeFilter = "all" | "in_person" | "online";

const CONSULTATION_MODE_OPTIONS: {
  value: ConsultationModeFilter;
  label: string;
}[] = [
  { value: "all", label: "All modes" },
  { value: "in_person", label: "In person" },
  { value: "online", label: "Online" },
];

function getConsultationModeLabel(mode: AppointmentSlot["consultationMode"]): string {
  return mode === "online" ? "Online visit" : "In person";
}

export function BookingSkeleton() {
  return (
    <section
      role="status"
      aria-live="polite"
      className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-14"
    >
      <div className="h-11 w-52 animate-pulse rounded-control bg-muted" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div className="h-96 animate-pulse rounded-panel bg-muted" />
        <div className="h-64 animate-pulse rounded-panel bg-muted" />
      </div>
      <span className="sr-only">Loading appointment booking...</span>
    </section>
  );
}

export function BookingClient() {
  const params = useParams<{ id: string }>();
  const idParam = params.id;
  const doctorId =
    typeof idParam === "string"
      ? idParam
      : Array.isArray(idParam)
        ? idParam[0] ?? ""
        : "";

  const {
    execute: loadDoctor,
    status: doctorStatus,
    data: doctor,
    error: doctorError,
  } = useApiAction(doctorsService.getById);
  const {
    execute: loadSlots,
    status: slotsStatus,
    data: slots,
    error: slotsError,
  } = useApiAction(slotsService.list);

  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [reason, setReason] = useState("");
  const [modeFilter, setModeFilter] =
    useState<ConsultationModeFilter>("all");
  const [formErrorTitle, setFormErrorTitle] = useState(
    "Unable to book appointment"
  );
  const [formError, setFormError] = useState<string | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [appointment, setAppointment] = useState<Appointment | null>(null);
  const [bookedSlot, setBookedSlot] = useState<AppointmentSlot | null>(null);
  const [isStartingCheckout, setIsStartingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    if (doctorId) {
      void loadDoctor(doctorId);
    }
  }, [doctorId, loadDoctor]);

  useEffect(() => {
    if (doctorId) {
      void loadSlots({
        doctor: doctorId,
        consultationMode: modeFilter === "all" ? undefined : modeFilter,
      });
    }
  }, [doctorId, loadSlots, modeFilter]);

  useEffect(() => {
    function handlePageShow() {
      setIsStartingCheckout(false);
    }

    window.addEventListener("pageshow", handlePageShow);
    return () => {
      window.removeEventListener("pageshow", handlePageShow);
    };
  }, []);

  const doctorLoading = doctorStatus === "idle" || doctorStatus === "loading";
  const slotsLoading = slotsStatus === "idle" || slotsStatus === "loading";
  const availableSlots = (slots ?? []).filter(
    (slot) => slot.status === "available"
  );

  if (doctorLoading) {
    return <BookingSkeleton />;
  }

  if (doctorError || !doctor) {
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
              {doctorError?.message || "Specialist profile not found."}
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
  const verificationStatus: DoctorVerificationStatus =
    doctor.verificationStatus ||
    (doctor.isVerified ? "verified" : "pending");
  const profileHref = `/specialists/${encodeURIComponent(doctor.id)}` as Route;
  const appointmentsHref = "/appointments" as Route;

  function changeModeFilter(nextMode: ConsultationModeFilter) {
    setModeFilter(nextMode);
    setSelectedSlotId("");
    setFormError(null);
    setFormErrorTitle("Unable to book appointment");
  }

  async function startCheckout(appointmentId: string): Promise<boolean> {
    if (isStartingCheckout) {
      return false;
    }

    setIsStartingCheckout(true);
    setCheckoutError(null);
    let redirected = false;

    try {
      const result = await paymentsService.createCheckout({ appointmentId });

      if (!result.success) {
        setCheckoutError(
          result.error.message ||
            "Unable to start Stripe Checkout for this appointment."
        );
        return false;
      }

      if (!result.data.checkoutUrl) {
        setCheckoutError(
          "WeCare-Server did not return a Stripe Checkout URL for this appointment."
        );
        return false;
      }

      savePaymentReturnHints({
        appointmentId,
        paymentId: result.data.payment.id,
        sessionId: result.data.sessionId ?? undefined,
      });

      redirected = redirectToStripeCheckout(result.data.checkoutUrl);
      if (!redirected) {
        setCheckoutError(
          "The Stripe Checkout URL returned by WeCare-Server was not valid."
        );
        return false;
      }

      return true;
    } catch (error) {
      setCheckoutError(
        error instanceof Error
          ? error.message
          : "Unable to start Stripe Checkout for this appointment."
      );
      return false;
    } finally {
      if (!redirected) {
        setIsStartingCheckout(false);
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setFormErrorTitle("Unable to book appointment");
    setCheckoutError(null);

    if (!selectedSlotId) {
      setFormError("Choose an available appointment time to continue.");
      return;
    }

    if (reason.trim().length > 1000) {
      setFormError("Reason must be 1000 characters or fewer.");
      return;
    }

    if (isBooking) {
      return;
    }

    const slot = availableSlots.find((item) => item.id === selectedSlotId) ?? null;
    setIsBooking(true);

    try {
      const result = await appointmentsService.book({
        slotId: selectedSlotId,
        reason: reason.trim() || undefined,
      });

      if (!result.success) {
        const isConflict =
          result.error.status === 409 ||
          result.error.code === "CONFLICT" ||
          /already booked|no longer available|slot is/i.test(
            result.error.message
          );

        setFormErrorTitle(
          isConflict
            ? "Appointment time conflict"
            : "Unable to book appointment"
        );
        setFormError(
          result.error.message ||
            (isConflict
              ? "This appointment time is no longer available. Choose another slot."
              : "Unable to book this appointment.")
        );

        if (isConflict) {
          setSelectedSlotId("");
          void loadSlots({
            doctor: doctorId,
            consultationMode:
              modeFilter === "all" ? undefined : modeFilter,
          });
        }
        return;
      }

      setAppointment(result.data);
      setBookedSlot(slot);
      await startCheckout(result.data._id);
    } catch (error) {
      setFormErrorTitle("Unable to book appointment");
      setFormError(
        error instanceof Error
          ? error.message
          : "Unable to book this appointment."
      );
    } finally {
      setIsBooking(false);
    }
  }

  if (appointment) {
    return (
      <section className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
        <div
          role="status"
          aria-live="polite"
          className="rounded-panel border border-brand-200 bg-brand-50 p-5 text-brand-900 sm:p-7"
        >
          <div className="flex items-start gap-3">
            {isStartingCheckout && !checkoutError ? (
              <Loader2
                className="mt-0.5 size-6 shrink-0 animate-spin text-brand-700"
                aria-hidden="true"
              />
            ) : checkoutError ? (
              <CircleAlert
                className="mt-0.5 size-6 shrink-0 text-destructive"
                aria-hidden="true"
              />
            ) : (
              <CheckCircle2
                className="mt-0.5 size-6 shrink-0 text-brand-700"
                aria-hidden="true"
              />
            )}
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                {isStartingCheckout && !checkoutError
                  ? "Opening secure Stripe Checkout"
                  : checkoutError
                    ? "Appointment reserved — payment not started"
                    : "Appointment reserved"}
              </h1>
              <p className="mt-2 text-sm leading-6 text-brand-800">
                Your appointment with {name} is saved with status{" "}
                <span className="font-semibold">
                  {appointment.status}
                </span>
                .
              </p>
              {bookedSlot ? (
                <p className="mt-2 text-sm leading-6 text-brand-800">
                  {formatSlotDate(bookedSlot.date)}, {bookedSlot.startTime} to{" "}
                  {bookedSlot.endTime} ·{" "}
                  {getConsultationModeLabel(bookedSlot.consultationMode)}
                </p>
              ) : null}
              <p className="mt-2 font-mono text-xs text-brand-800/80">
                Appointment ID: {appointment._id}
              </p>
              {typeof appointment.consultationFee === "number" &&
              appointment.consultationFee > 0 ? (
                <p className="mt-2 text-sm leading-6 text-brand-800">
                  Amount due:{" "}
                  <span className="font-semibold">
                    {formatConsultationFee(appointment.consultationFee)}
                  </span>
                </p>
              ) : null}
              {checkoutError ? (
                <div className="mt-4">
                  <FormAlert
                    title="Unable to start payment"
                    message={checkoutError}
                  />
                </div>
              ) : isStartingCheckout ? (
                <p className="mt-3 text-sm leading-6 text-brand-800">
                  Redirecting to Stripe Checkout to complete payment. Your
                  appointment is not marked paid until WeCare-Server verifies
                  the Stripe payment.
                </p>
              ) : (
                <p className="mt-3 text-sm leading-6 text-brand-800">
                  Continue to Stripe Checkout to complete payment for this
                  appointment.
                </p>
              )}
            </div>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            {!isStartingCheckout ? (
              <Button
                type="button"
                onClick={() => {
                  void startCheckout(appointment._id);
                }}
              >
                <CreditCard className="size-4" aria-hidden="true" />
                {checkoutError ? "Try payment again" : "Continue to payment"}
              </Button>
            ) : null}
            <Button asChild variant={checkoutError ? "default" : "outline"}>
              <Link href={appointmentsHref}>View my appointments</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={profileHref}>Back to specialist profile</Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:py-14">
      <Link
        href={profileHref}
        className="inline-flex min-h-11 items-center gap-2 rounded-control text-sm font-semibold text-brand-800 outline-none transition-colors hover:text-clay-700 hover:underline focus-visible:ring-3 focus-visible:ring-ring"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        Back to specialist profile
      </Link>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_19rem] lg:gap-8">
        <form
          onSubmit={handleSubmit}
          noValidate
          aria-busy={isBooking}
          className="rounded-panel border border-border bg-card p-5 sm:p-6"
        >
          <div className="flex items-start gap-3 border-b border-border pb-4">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
              <CalendarCheck2 className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-lg font-semibold tracking-tight">
                Choose an appointment time
              </h2>
              <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
                Book an available slot with {name}. Times come from the live
                WeCare schedule.
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold tracking-tight">
                Available appointment times
              </h3>
              <p className="mt-1 text-sm leading-6 text-muted-foreground">
                Choose a time that works for you. Availability is confirmed by
                WeCare-Server when you book.
              </p>
            </div>
            <div
              role="group"
              aria-label="Consultation mode"
              className="flex flex-wrap gap-1.5"
            >
              {CONSULTATION_MODE_OPTIONS.map((option) => (
                <Button
                  key={option.value}
                  type="button"
                  size="sm"
                  variant={
                    modeFilter === option.value ? "default" : "outline"
                  }
                  aria-pressed={modeFilter === option.value}
                  onClick={() => changeModeFilter(option.value)}
                >
                  {option.label}
                </Button>
              ))}
            </div>
          </div>

          {slotsLoading ? (
            <div
              role="status"
              aria-live="polite"
              className="mt-5 grid gap-3 sm:grid-cols-2"
            >
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-24 animate-pulse rounded-control bg-muted"
                />
              ))}
              <span className="sr-only">Loading available slots...</span>
            </div>
          ) : slotsError ? (
            <div className="mt-5">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Unable to load appointment times</AlertTitle>
                <AlertDescription>
                  {slotsError.message || "Please try again in a moment."}
                </AlertDescription>
              </Alert>
              <Button
                type="button"
                variant="outline"
                className="mt-4"
                onClick={() => {
                  void loadSlots({
                    doctor: doctorId,
                    consultationMode:
                      modeFilter === "all" ? undefined : modeFilter,
                  });
                }}
              >
                <RotateCcw className="size-4" aria-hidden="true" />
                Try again
              </Button>
            </div>
          ) : availableSlots.length === 0 ? (
            <div className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-10 text-center">
              <p className="font-medium">
                {modeFilter === "all"
                  ? "No available appointment times are published yet."
                  : `No ${
                      modeFilter === "online" ? "online" : "in-person"
                    } appointment times are available for this specialist yet.`}
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                The care team has not published an available slot for this
                filter. Try another consultation mode, check back later, or
                browse other registered specialists.
              </p>
              <Button asChild variant="outline" className="mt-5">
                <Link href="/specialists">Browse specialists</Link>
              </Button>
            </div>
          ) : (
            <>
              <fieldset className="mt-5">
                <legend className="sr-only">Available appointment slots</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  {availableSlots.map((slot) => {
                    const selected = selectedSlotId === slot.id;

                    return (
                      <label
                        key={slot.id}
                        className={cn(
                          "flex cursor-pointer flex-col gap-1.5 rounded-control border p-3.5 transition-colors has-[:focus-visible]:ring-3 has-[:focus-visible]:ring-ring",
                          selected
                            ? "border-brand-700 bg-brand-50 ring-1 ring-brand-700"
                            : "border-border bg-background hover:border-brand-300"
                        )}
                      >
                        <input
                          type="radio"
                          name="appointment-slot"
                          value={slot.id}
                          checked={selected}
                          onChange={() => {
                            setSelectedSlotId(slot.id);
                            setFormError(null);
                          }}
                          className="sr-only"
                        />
                        <span className="text-sm font-semibold">
                          {formatSlotDate(slot.date)}
                        </span>
                        <span className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Clock3 className="size-4" aria-hidden="true" />
                          {slot.startTime} to {slot.endTime}
                        </span>
                        <span className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                          <span>
                            {getConsultationModeLabel(slot.consultationMode)}
                          </span>
                          {typeof slot.consultationFee === "number" ? (
                            <span className="font-medium text-foreground">
                              {formatConsultationFee(slot.consultationFee)}
                            </span>
                          ) : null}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="mt-5 grid gap-2 border-t border-border pt-5">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="booking-reason">
                    Reason for visit (optional)
                  </Label>
                  <span className="font-mono text-xs text-muted-foreground">
                    {reason.length}/1000
                  </span>
                </div>
                <Textarea
                  id="booking-reason"
                  name="reason"
                  rows={3}
                  maxLength={1000}
                  placeholder="Share a short note for the care team."
                  value={reason}
                  onChange={(event) => setReason(event.target.value)}
                  disabled={isBooking}
                  aria-invalid={Boolean(formError)}
                  aria-describedby={
                    formError ? "booking-form-error" : undefined
                  }
                />
              </div>
            </>
          )}

          {formError ? (
            <div id="booking-form-error" className="mt-5">
              <FormAlert
                title={formErrorTitle}
                message={formError}
              />
            </div>
          ) : null}

          {availableSlots.length > 0 ? (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
              <p className="max-w-sm text-xs leading-5 text-muted-foreground">
                WeCare-Server reserves the selected slot, then redirects you to
                secure Stripe Checkout to complete payment. Payment is verified
                by the backend before it is marked paid.
              </p>
              <Button type="submit" disabled={isBooking}>
                {isBooking ? (
                  <Loader2
                    className="size-4 animate-spin"
                    aria-hidden="true"
                  />
                ) : (
                  <CreditCard className="size-4" aria-hidden="true" />
                )}
                {isBooking ? "Reserving appointment..." : "Continue to payment"}
              </Button>
            </div>
          ) : null}
        </form>

        <aside className="flex flex-col gap-5">
          <div className="rounded-panel border border-border bg-card p-5">
            <div className="flex items-start gap-3">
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
                  <h2 className="text-base font-semibold tracking-tight">
                    {name}
                  </h2>
                  <DoctorVerificationBadge status={verificationStatus} />
                </div>
                <p className="mt-1 text-sm font-medium text-brand-800">
                  {specialty}
                </p>
                {doctor.department?.name ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {doctor.department.name}
                  </p>
                ) : null}
              </div>
            </div>

            <dl className="mt-4 grid gap-2.5 border-t border-border pt-4 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="size-4" aria-hidden="true" />
                  Location
                </dt>
                <dd className="text-right font-medium">
                  {doctor.location?.trim() || "Not listed"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3">
                <dt className="flex items-center gap-2 text-muted-foreground">
                  <Stethoscope className="size-4" aria-hidden="true" />
                  Consultation
                </dt>
                <dd className="text-right font-medium">
                  {formatConsultationFee(doctor.consultationFee)}
                </dd>
              </div>
            </dl>
          </div>

          <div className="rounded-panel border border-brand-800 bg-brand-950 p-5 text-brand-50">
            <ShieldCheck
              className="size-5 text-clay-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-semibold tracking-tight">
              Booking is patient-only
            </h2>
            <p className="mt-2 text-sm leading-6 text-brand-50/70">
              Appointments are stored and confirmed by WeCare-Server. Payment
              is completed on Stripe Checkout and verified by the backend
              before it appears as paid.
            </p>
          </div>
        </aside>
      </div>
    </section>
  );
}
