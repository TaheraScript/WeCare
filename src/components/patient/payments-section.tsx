"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  CheckCircle2,
  CircleAlert,
  CreditCard,
  Download,
  Loader2,
  ReceiptText,
  RotateCcw,
  X,
} from "lucide-react";

import {
  formatConsultationMode,
  formatPatientDate,
  formatPatientDateTime,
  formatPatientMoney,
} from "@/components/patient/patient-format";
import { InvoiceDownloadButton } from "@/components/patient/invoice-download-button";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import type {
  PaymentReceipt,
  PaymentStatus,
} from "@/lib/api/models";
import { paymentsService } from "@/lib/api/services/payments.service";
import { cn } from "@/lib/utils";

const paymentStatusStyles: Record<PaymentStatus, string> = {
  paid: "border-brand-200 bg-brand-50 text-brand-800",
  pending: "border-clay-200 bg-clay-50 text-clay-800",
  failed: "border-destructive/30 bg-destructive/10 text-destructive",
  refunded: "border-border bg-secondary text-secondary-foreground",
  cancelled: "border-border bg-muted text-muted-foreground",
};

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn("capitalize", paymentStatusStyles[status])}
    >
      {status}
    </Badge>
  );
}

export function PatientPaymentsSection() {
  const {
    execute: loadPayments,
    status,
    data: payments,
    error,
  } = useApiAction(paymentsService.listMine);

  const [receiptTargetId, setReceiptTargetId] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [isLoadingReceipt, setIsLoadingReceipt] = useState(false);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  const isLoading = status === "idle" || status === "loading";
  const records = payments ?? [];

  async function handleViewReceipt(paymentId: string) {
    setReceiptTargetId(paymentId);
    setReceipt(null);
    setReceiptError(null);
    setIsLoadingReceipt(true);

    try {
      const result = await paymentsService.getReceipt(paymentId);

      if (!result.success) {
        setReceiptError(
          result.error.message || "Unable to load this payment receipt."
        );
        return;
      }

      setReceipt(result.data.receipt);
    } catch (error) {
      setReceiptError(
        error instanceof Error
          ? error.message
          : "Unable to load this payment receipt."
      );
    } finally {
      setIsLoadingReceipt(false);
    }
  }

  function closeReceipt() {
    setReceiptTargetId(null);
    setReceipt(null);
    setReceiptError(null);
  }

  async function handleDownloadReceipt() {
    if (!receipt) {
      return;
    }
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF();
    let y = 20;
    const addLine = (label: string, value: string) => {
      doc.text(`${label}: ${value}`, 14, y);
      y += 9;
    };
    doc.setFontSize(18);
    doc.text("WeCare Payment Receipt", 14, y);
    y += 12;
    doc.setFontSize(11);
    addLine("Receipt", receipt.receiptNumber);
    addLine("Amount", `${receipt.amount} ${receipt.currency}`);
    addLine("Status", receipt.status);
    addLine("Method", (receipt.method ?? "unknown").replace("_", " "));
    addLine("Paid", String(receipt.paidAt ?? receipt.paymentTimestamp ?? "Not listed"));
    addLine("Patient", receipt.patient?.name ?? "Not listed");
    addLine("Doctor", receipt.doctor?.name ?? "Not listed");
    addLine("Department", receipt.department?.name ?? "Not listed");
    addLine("Appointment", `${receipt.appointmentDate ?? "Not listed"} ${receipt.startTime ?? ""}`.trim());
    addLine("Transaction", String(receipt.transactionReference ?? receipt.transactionId ?? "Not listed"));
    addLine("Issued", receipt.issuedAt);
    doc.save(`${receipt.receiptNumber}.pdf`);
    toast.success("Receipt PDF downloaded.");
  }
  return (
    <section
      aria-labelledby="patient-payments-heading"
      className="rounded-panel border border-border bg-card p-5 sm:p-6"
    >
      <div className="flex items-start gap-3 border-b border-border pb-4">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-control border border-border bg-background text-brand-700">
          <CreditCard className="size-5" aria-hidden="true" />
        </span>
        <div>
          <h2
            id="patient-payments-heading"
            className="text-lg font-semibold tracking-tight"
          >
            Payment history
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Payments recorded for your appointments and receipts for successful
            payments.
          </p>
        </div>
      </div>

      {isLoading ? (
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
          <span className="sr-only">Loading payment history...</span>
        </div>
      ) : error ? (
        <div className="mt-5 max-w-xl">
          <Alert variant="destructive">
            <CircleAlert aria-hidden="true" />
            <AlertTitle>Unable to load payment history</AlertTitle>
            <AlertDescription>
              {error.message || "Please try again in a moment."}
            </AlertDescription>
          </Alert>
          <Button
            type="button"
            variant="outline"
            className="mt-4"
            onClick={() => {
              void loadPayments();
            }}
          >
            <RotateCcw className="size-4" aria-hidden="true" />
            Try again
          </Button>
        </div>
      ) : records.length === 0 ? (
        <p className="mt-5 rounded-panel border border-dashed border-border bg-background px-5 py-8 text-sm leading-6 text-muted-foreground">
          No payments are recorded yet. Payment records from WeCare-Server
          will appear here.
        </p>
      ) : (
        <ul className="mt-5 divide-y divide-border border-t border-border">
          {records.map((payment) => {
            const appointmentDoctor =
              payment.appointmentDetails?.doctor?.name?.trim() ||
              "Appointment";
            const isPaid =
              payment.receiptAvailable || payment.status === "paid";
            const loadingThis =
              isLoadingReceipt && receiptTargetId === payment.id;

            return (
              <li
                key={payment.id}
                className="grid gap-3 py-4 sm:grid-cols-[1fr_auto] sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold">
                      {formatPatientMoney(payment.amount, payment.currency)}
                    </p>
                    <PaymentStatusBadge status={payment.status} />
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {appointmentDoctor}
                    {payment.appointmentDate
                      ? ` · ${formatPatientDate(payment.appointmentDate)}`
                      : ""}
                    {payment.startTime
                      ? ` · ${payment.startTime}`
                      : ""}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-xs text-muted-foreground">
                    <span className="capitalize">
                      {(payment.method ?? "Unknown method").replace("_", " ")}
                    </span>
                    {payment.bookingReference ? (
                      <span>Booking {payment.bookingReference}</span>
                    ) : null}
                    {payment.transactionReference ? (
                      <span>Ref {payment.transactionReference}</span>
                    ) : null}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:justify-self-end">
                  {isPaid ? (
                    <>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          void handleViewReceipt(payment.id);
                        }}
                        disabled={loadingThis}
                      >
                        {loadingThis ? (
                          <Loader2
                            className="size-4 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <ReceiptText
                            className="size-4"
                            aria-hidden="true"
                          />
                        )}
                        {loadingThis ? "Loading receipt..." : "View receipt"}
                      </Button>
                      <InvoiceDownloadButton
                        appointmentId={
                          payment.appointmentId ??
                          payment.appointmentDetails?.id ??
                          undefined
                        }
                        paymentId={payment.id}
                        label="Invoice PDF"
                      />
                    </>
                  ) : (
                    <span className="text-xs text-muted-foreground">
                      Receipt unavailable
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {receiptTargetId ? (
        <div className="mt-5 rounded-panel border border-border bg-background p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
            <div className="flex items-center gap-2">
              <ReceiptText
                className="size-5 text-brand-700"
                aria-hidden="true"
              />
              <h3 className="text-base font-semibold tracking-tight">
                Payment receipt
              </h3>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label="Close receipt"
              onClick={closeReceipt}
            >
              <X className="size-4" aria-hidden="true" />
            </Button>
          </div>

          {isLoadingReceipt ? (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-3 py-6 text-sm text-muted-foreground"
            >
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Loading receipt...
            </div>
          ) : receiptError ? (
            <div className="mt-4">
              <Alert variant="destructive">
                <CircleAlert aria-hidden="true" />
                <AlertTitle>Unable to load receipt</AlertTitle>
                <AlertDescription>{receiptError}</AlertDescription>
              </Alert>
            </div>
          ) : receipt ? (
            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold">
                    {receipt.receiptNumber}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Issued {formatPatientDate(receipt.issuedAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PressedReceiptStatus status={receipt.status} />
                  <Button type="button" size="sm" variant="outline" onClick={() => void handleDownloadReceipt()}>
                    <Download className="size-4" aria-hidden="true" />
                    Download PDF
                  </Button>
                </div>
              </div>

              <dl className="mt-4 grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Amount paid</dt>
                  <dd className="font-medium">
                    {formatPatientMoney(receipt.amount, receipt.currency)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Method</dt>
                  <dd className="font-medium capitalize">
                    {(receipt.method ?? "Unknown").replace("_", " ")}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Paid</dt>
                  <dd className="text-right font-medium">
                    {formatPatientDate(
                      receipt.paidAt ?? receipt.paymentTimestamp
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Patient</dt>
                  <dd className="text-right font-medium">
                    {receipt.patient?.name?.trim() || "Not listed"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Specialist</dt>
                  <dd className="text-right font-medium">
                    {receipt.doctor?.name?.trim() || "Not listed"}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Appointment</dt>
                  <dd className="text-right font-medium">
                    {formatPatientDateTime(
                      receipt.appointmentDate,
                      receipt.startTime
                    )}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Consultation</dt>
                  <dd className="text-right font-medium">
                    {formatConsultationMode(receipt.consultationMode)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <dt className="text-muted-foreground">Transaction ref</dt>
                  <dd className="text-right font-mono text-xs font-medium">
                    {receipt.transactionReference ||
                      receipt.transactionId ||
                      "Not listed"}
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex items-center gap-2 border-t border-border pt-4 text-xs text-muted-foreground">
                <CheckCircle2
                  className="size-4 shrink-0 text-brand-700"
                  aria-hidden="true"
                />
                Receipt retrieved from the WeCare-Server payment record.
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
}

function PressedReceiptStatus({ status }: { status: PaymentStatus }) {
  return <PaymentStatusBadge status={status} />;
}
