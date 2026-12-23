"use client";

import { useEffect, useState } from "react";
import type { Route } from "next";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  CircleAlert,
  Clock3,
  Loader2,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import {
  formatConsultationMode,
  formatPatientDate,
  formatPatientDateTime,
  formatPatientMoney,
} from "@/components/patient/patient-format";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Payment } from "@/lib/api/models";
import { paymentsService } from "@/lib/api/services/payments.service";
import {
  clearPaymentReturnHints,
  readPaymentReturnHints,
} from "@/lib/payment-return-hints";

type ReturnRouteStatus = "success" | "cancel" | "fail";

type VerificationState =
  | "loading"
  | "verifying"
  | "verified"
  | "not_found"
  | "error";

type PaymentLookupOutcome =
  | { kind: "found"; payment: Payment }
  | { kind: "not_found" }
  | { kind: "error"; message: string };

const MAX_STATUS_POLL_ATTEMPTS = 5;
const STATUS_POLL_DELAY_MS = 1500;

const paymentStatusLabels: Record<Payment["status"], string> = {
  pending: "Pending",
  paid: "Paid",
  failed: "Failed",
  refunded: "Refunded",
  cancelled: "Cancelled",
};

const paymentStatusStyles: Record<Payment["status"], string> = {
  paid: "border-brand-200 bg-brand-50 text-brand-800",
  pending: "border-clay-200 bg-clay-50 text-clay-800",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  refunded: "border-border bg-secondary text-secondary-foreground",
  cancelled: "border-border bg-muted text-muted-foreground",
};

async function lookupPayment({
  paymentId,
  appointmentId,
  sessionId,
}: {
  paymentId?: string;
  appointmentId?: string;
  sessionId?: string;
}): Promise<PaymentLookupOutcome> {
  if (paymentId) {
    const result = await paymentsService.getById(paymentId);
    if (result.success) {
      return { kind: "found", payment: result.data };
    }
    if (result.error.status !== 404 && result.error.status !== 400) {
      return {
        kind: "error",
        message:
          result.error.message ||
          "Unable to verify this payment with WeCare-Server.",
      };
    }
  }

  if (appointmentId) {
    const result = await paymentsService.getByAppointment(appointmentId);
    if (result.success) {
      return { kind: "found", payment: result.data };
    }
    if (result.error.status !== 404 && result.error.status !== 400) {
      return {
        kind: "error",
        message:
          result.error.message ||
          "Unable to verify this payment with WeCare-Server.",
      };
    }
  }

  if (sessionId) {
    const listResult = await paymentsService.listMine();
    if (!listResult.success) {
      return {
        kind: "error",
        message:
          listResult.error.message ||
          "Unable to verify this payment with WeCare-Server.",
      };
    }

    const matched = listResult.data.find(
      (payment) =>
        payment.sessionId === sessionId ||
        payment.stripeSessionId === sessionId ||
        payment.transactionId === sessionId ||
        payment.transactionReference === sessionId
    );

    if (matched) {
      return { kind: "found", payment: matched };
    }
  }

  return { kind: "not_found" };
}

function PaymentStatusBadge({ status }: { status: Payment["status"] }) {
  return (
    <Badge variant="outline" className={paymentStatusStyles[status]}>
      {paymentStatusLabels[status]}
    </Badge>
  );
}

function getRouteFallbackCopy(routeStatus: ReturnRouteStatus): {
  title: string;
  description: string;
} {
  if (routeStatus === "success") {
    return {
      title: "Payment not confirmed",
      description:
        "We could not find a verified payment for this return in WeCare-Server. A Stripe return URL is never treated as proof of payment; your payment is only complete after the backend confirms it.",
    };
  }

  if (routeStatus === "cancel") {
    return {
      title: "Checkout cancelled",
      description:
        "No completed payment was verified for this return. If checkout was cancelled, no successful charge is recorded unless it appears in your payment history.",
    };
  }

  return {
    title: "Payment not completed",
    description:
      "We could not verify a completed payment for this return. Check your payment history and try again from My Appointments.",
  };
}

function getVerifiedPaymentCopy(
  payment: Payment,
  routeStatus: ReturnRouteStatus
): {
  title: string;
  description: string;
  icon: typeof CheckCircle2;
  iconClass: string;
} {
  if (payment.status === "paid") {
    return {
      title: "Payment confirmed",
      description:
        "WeCare-Server has verified this payment as paid. Your appointment and receipt are available in your patient workspace.",
      icon: CheckCircle2,
      iconClass: "text-brand-700",
    };
  }

  if (payment.status === "pending") {
    return {
      title:
        routeStatus === "cancel"
          ? "Checkout cancelled — payment still pending"
          : routeStatus === "fail"
            ? "Payment not completed — status pending"
            : "Payment verification pending",
      description:
        "WeCare-Server still reports this payment as pending. It is not marked as paid until the backend confirms the Stripe charge.",
      icon: Clock3,
      iconClass: "text-clay-600",
    };
  }

  if (payment.status === "failed") {
    return {
      title: "Payment failed",
      description:
        "WeCare-Server reports this payment as failed. No successful payment is recorded for this appointment.",
      icon: XCircle,
      iconClass: "text-destructive",
    };
  }

  if (payment.status === "cancelled") {
    return {
      title: "Payment cancelled",
      description:
        "WeCare-Server reports this payment as cancelled. No successful payment is recorded for this appointment.",
      icon: CircleAlert,
      iconClass: "text-clay-600",
    };
  }

  return {
    title: "Payment refunded",
    description: "WeCare-Server reports this payment as refunded.",
    icon: CircleAlert,
    iconClass: "text-muted-foreground",
  };
}

export function PaymentStatus({ status }: { status: ReturnRouteStatus }) {
  const searchParams = useSearchParams();
  const sessionIdParam = (
    searchParams.get("session_id") ??
    searchParams.get("sessionId") ??
    ""
  ).trim();
  const paymentIdParam = (
    searchParams.get("payment_id") ??
    searchParams.get("paymentId") ??
    ""
  ).trim();
  const appointmentIdParam = (
    searchParams.get("appointment_id") ??
    searchParams.get("appointmentId") ??
    ""
  ).trim();

  const [verificationState, setVerificationState] =
    useState<VerificationState>("loading");
  const [payment, setPayment] = useState<Payment | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function verifyPayment() {
      await Promise.resolve();
      if (cancelled) {
        return;
      }

      const hasQueryHints = Boolean(
        paymentIdParam || appointmentIdParam || sessionIdParam
      );
      const storedHints = hasQueryHints ? {} : readPaymentReturnHints();

      const lookup = {
        paymentId: paymentIdParam || storedHints.paymentId,
        appointmentId: appointmentIdParam || storedHints.appointmentId,
        sessionId: sessionIdParam || storedHints.sessionId,
      };

      if (!lookup.paymentId && !lookup.appointmentId && !lookup.sessionId) {
        setPayment(null);
        setErrorMessage(null);
        setVerificationState("not_found");
        return;
      }

      const maxAttempts =
        status === "success" ? MAX_STATUS_POLL_ATTEMPTS : 1;

      for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
        const outcome = await lookupPayment(lookup);
        if (cancelled) {
          return;
        }

        if (outcome.kind === "error") {
          setPayment(null);
          setErrorMessage(outcome.message);
          setVerificationState("error");
          return;
        }

        if (outcome.kind === "not_found") {
          setPayment(null);
          setErrorMessage(null);
          setVerificationState("not_found");
          clearPaymentReturnHints();
          return;
        }

        setPayment(outcome.payment);
        setErrorMessage(null);

        if (
          outcome.payment.status === "pending" &&
          status === "success" &&
          attempt < maxAttempts - 1
        ) {
          setVerificationState("verifying");
          await new Promise((resolve) =>
            setTimeout(resolve, STATUS_POLL_DELAY_MS)
          );
          if (cancelled) {
            return;
          }
          continue;
        }

        setVerificationState("verified");
        if (outcome.payment.status !== "pending") {
          clearPaymentReturnHints();
        }
        return;
      }
    }

    void verifyPayment();

    return () => {
      cancelled = true;
    };
  }, [
    appointmentIdParam,
    paymentIdParam,
    refreshKey,
    sessionIdParam,
    status,
  ]);

  function handleCheckAgain() {
    setErrorMessage(null);
    setVerificationState("loading");
    setRefreshKey((value) => value + 1);
  }

  if (verificationState === "loading" || verificationState === "verifying") {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <div
          role="status"
          aria-live="polite"
          className="rounded-panel border border-border bg-card p-8"
        >
          <Loader2
            className="size-9 animate-spin text-brand-700"
            aria-hidden="true"
          />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
            {verificationState === "verifying"
              ? "Confirming payment with WeCare-Server"
              : "Checking payment status"}
          </h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            {verificationState === "verifying"
              ? "Stripe returned you to WeCare. Waiting for the backend to verify the payment before showing a final status."
              : "We are verifying this return with WeCare-Server. Redirect details alone never confirm a payment."}
          </p>
        </div>
      </section>
    );
  }

  if (verificationState === "error") {
    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-panel border border-border bg-card p-6 sm:p-8">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to verify payment</AlertTitle>
            <AlertDescription>
              {errorMessage ||
                "WeCare-Server could not confirm payment status right now."}
            </AlertDescription>
          </Alert>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="button" onClick={handleCheckAgain}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Check status again
            </Button>
            <Button asChild variant="outline">
              <Link href={"/appointments" as Route}>
                View my appointments
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={"/patient/dashboard" as Route}>
                Patient dashboard
              </Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  if (verificationState === "not_found" || !payment) {
    const copy = getRouteFallbackCopy(status);
    const Icon = status === "fail" ? XCircle : CircleAlert;
    const iconClass =
      status === "fail"
        ? "text-destructive"
        : status === "cancel"
          ? "text-clay-600"
          : "text-brand-700";

    return (
      <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
        <div className="rounded-panel border border-border bg-card p-6 sm:p-8">
          <Icon className={`size-10 ${iconClass}`} aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
            {copy.title}
          </h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">
            {copy.description}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button asChild>
              <Link href={"/appointments" as Route}>
                {status === "success"
                  ? "View my appointments"
                  : status === "cancel"
                    ? "Return to my appointments"
                    : "Try payment again"}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={"/patient/dashboard" as Route}>
                Patient dashboard
              </Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const copy = getVerifiedPaymentCopy(payment, status);
  const Icon = copy.icon;
  const appointmentDate =
    payment.appointmentDate ?? payment.appointmentDetails?.date ?? null;
  const startTime =
    payment.startTime ?? payment.appointmentDetails?.startTime ?? null;
  const endTime = payment.endTime ?? payment.appointmentDetails?.endTime ?? null;
  const consultationMode =
    payment.consultationMode ??
    payment.appointmentDetails?.consultationMode ??
    null;
  const isPending = payment.status === "pending";
  const isPaid = payment.status === "paid";

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-16 sm:px-6">
      <div className="rounded-panel border border-border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Icon className={`size-10 ${copy.iconClass}`} aria-hidden="true" />
          <Badge
            variant="outline"
            className="border-brand-200 bg-brand-50 text-brand-800"
          >
            <ShieldCheck aria-hidden="true" />
            Verified by WeCare-Server
          </Badge>
        </div>

        <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
          {copy.title}
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          {copy.description}
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <PaymentStatusBadge status={payment.status} />
          <span className="font-mono text-xs text-muted-foreground">
            Payment {payment.id}
          </span>
        </div>

        <dl className="mt-5 grid gap-3 border-t border-border pt-5 text-sm sm:grid-cols-2">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Amount</dt>
            <dd className="font-medium">
              {formatPatientMoney(payment.amount, payment.currency)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Specialist</dt>
            <dd className="text-right font-medium">
              {payment.appointmentDetails?.doctor?.name?.trim() ||
                "Not listed"}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Appointment</dt>
            <dd className="text-right font-medium">
              {formatPatientDateTime(appointmentDate, startTime)}
              {endTime ? ` to ${endTime}` : ""}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Consultation</dt>
            <dd className="text-right font-medium">
              {formatConsultationMode(consultationMode)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">
              {isPaid ? "Paid" : "Payment updated"}
            </dt>
            <dd className="text-right font-medium">
              {formatPatientDate(
                payment.paidAt ??
                  payment.failedAt ??
                  payment.cancelledAt ??
                  payment.paymentTimestamp
              )}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Transaction ref</dt>
            <dd className="text-right font-mono text-xs font-medium break-all">
              {payment.transactionReference ||
                payment.transactionId ||
                payment.sessionId ||
                "Not listed"}
            </dd>
          </div>
        </dl>

        <div className="mt-7 flex flex-wrap gap-3">
          {isPending ? (
            <Button type="button" onClick={handleCheckAgain}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Check status again
            </Button>
          ) : null}

          {isPaid ? (
            <Button asChild>
              <Link href={"/appointments" as Route}>
                View payment history &amp; receipt
              </Link>
            </Button>
          ) : null}

          {!isPending && !isPaid ? (
            <Button asChild>
              <Link href={"/appointments" as Route}>
                Try payment again
              </Link>
            </Button>
          ) : null}

          {isPending ? (
            <Button asChild variant="outline">
              <Link href={"/appointments" as Route}>
                View my appointments
              </Link>
            </Button>
          ) : null}

          <Button asChild variant="outline">
            <Link href={"/patient/dashboard" as Route}>
              Patient dashboard
            </Link>
          </Button>
        </div>

        <p className="mt-5 flex items-start gap-2 border-t border-border pt-4 text-xs leading-5 text-muted-foreground">
          <ShieldCheck
            className="mt-0.5 size-3.5 shrink-0"
            aria-hidden="true"
          />
          Payment status is displayed only from the verified WeCare-Server
          payment record. Stripe keys stay on the server and are never exposed
          to the browser.
        </p>
      </div>
    </section>
  );
}
