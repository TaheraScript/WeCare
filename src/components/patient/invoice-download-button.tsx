"use client";

import { useState } from "react";
import { FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import type { Doctor } from "@/lib/api/models";
import { doctorsService } from "@/lib/api/services/doctors.service";
import { paymentsService } from "@/lib/api/services/payments.service";
import { downloadConsultationInvoicePdf } from "@/lib/pdf/consultation-invoice";

interface InvoiceDownloadButtonProps {
  appointmentId?: string;
  paymentId?: string;
  label?: string;
  variant?: "default" | "outline" | "ghost";
  size?: "default" | "sm";
  className?: string;
}

export function InvoiceDownloadButton({
  appointmentId,
  paymentId,
  label = "Download invoice",
  variant = "outline",
  size = "sm",
  className,
}: InvoiceDownloadButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);

  async function handleDownload() {
    if (isGenerating) {
      return;
    }

    if (!appointmentId && !paymentId) {
      toast.error("Select an appointment before downloading an invoice.");
      return;
    }

    setIsGenerating(true);

    try {
      const paymentResult = appointmentId
        ? await paymentsService.getByAppointment(appointmentId)
        : await paymentsService.getById(paymentId as string);

      if (!paymentResult.success) {
        if (paymentResult.error.status === 404) {
          toast.error(
            "No payment record was found for this appointment. An invoice is available after WeCare-Server confirms payment."
          );
        } else {
          toast.error(
            paymentResult.error.message ||
              "Unable to verify the appointment payment for this invoice."
          );
        }
        return;
      }

      const verifiedPayment = paymentResult.data;

      if (
        appointmentId &&
        verifiedPayment.appointmentId &&
        verifiedPayment.appointmentId !== appointmentId
      ) {
        toast.error(
          "The payment record does not match this appointment, so an invoice was not generated."
        );
        return;
      }

      if (verifiedPayment.status !== "paid") {
        toast.error(
          "An invoice is available only after WeCare-Server confirms the payment as paid."
        );
        return;
      }

      const receiptResult = await paymentsService.getReceipt(
        verifiedPayment.id
      );

      if (!receiptResult.success) {
        toast.error(
          receiptResult.error.message ||
            "Unable to load verified receipt details for this invoice."
        );
        return;
      }

      const verifiedReceipt = receiptResult.data.receipt;

      if (verifiedReceipt.status !== "paid") {
        toast.error(
          "The verified WeCare receipt does not mark this payment as paid, so an invoice was not generated."
        );
        return;
      }

      const doctorId =
        verifiedPayment.appointmentDetails?.doctor?.id ??
        verifiedPayment.doctorId ??
        null;
      let doctor: Doctor | null = null;

      if (doctorId) {
        const doctorResult = await doctorsService.getById(doctorId);
        if (doctorResult.success) {
          doctor = doctorResult.data;
        }
      }

      await downloadConsultationInvoicePdf({
        payment: verifiedPayment,
        receipt: verifiedReceipt,
        doctor,
      });

      toast.success("Consultation invoice PDF downloaded.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to generate the consultation invoice PDF."
      );
    } finally {
      setIsGenerating(false);
    }
  }

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      disabled={isGenerating || (!appointmentId && !paymentId)}
      aria-busy={isGenerating}
      aria-label={
        isGenerating ? "Generating consultation invoice PDF" : label
      }
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        void handleDownload();
      }}
    >
      {isGenerating ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <FileText className="size-4" aria-hidden="true" />
      )}
      {isGenerating ? "Preparing invoice..." : label}
    </Button>
  );
}
