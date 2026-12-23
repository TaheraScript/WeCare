import type { Doctor, Payment, PaymentReceipt } from "@/lib/api/models";

export interface ConsultationInvoiceInput {
  payment: Payment;
  receipt: PaymentReceipt;
  doctor: Doctor | null;
}

const BRAND: [number, number, number] = [16, 58, 45];
const TEXT: [number, number, number] = [25, 36, 31];
const MUTED: [number, number, number] = [92, 107, 99];
const LINE: [number, number, number] = [214, 222, 217];
const SOFT: [number, number, number] = [238, 246, 242];
const STATUS_BG: [number, number, number] = [222, 242, 232];
const STATUS_TEXT: [number, number, number] = [16, 80, 58];
const HEADER_TEXT: [number, number, number] = [246, 249, 247];
const HEADER_SUBTEXT: [number, number, number] = [210, 230, 220];

function cleanValue(value: string | null | undefined, fallback = "Not listed"): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function formatPdfMoney(amount: number, currency: string): string {
  const currencyCode = (currency || "USD").trim().toUpperCase();
  const numericAmount = Number.isFinite(amount) ? amount : 0;
  const absolute = Math.abs(numericAmount);
  const formatted = new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(absolute);
  const value = `${currencyCode} ${formatted}`;

  return numericAmount < 0 ? `-${value}` : value;
}

function formatPdfDate(
  value: string | null | undefined,
  includeTime = false
): string {
  if (!value) {
    return "Not listed";
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  const formatted = new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(includeTime
      ? {
          hour: "numeric",
          minute: "2-digit",
          timeZone: "UTC",
        }
      : { timeZone: "UTC" }),
  }).format(parsed);

  return includeTime
    ? `${formatted.replace(/\u202f|\u00a0/g, " ")} UTC`
    : formatted;
}

function formatPdfAppointmentDateTime(
  dateValue: string | null | undefined,
  startTime: string | null | undefined,
  endTime: string | null | undefined
): string {
  const dateLabel = formatPdfDate(dateValue);
  if (!startTime) {
    return dateLabel;
  }

  return `${dateLabel}, ${startTime}${endTime ? ` to ${endTime}` : ""}`;
}

function formatConsultationMode(mode: string | null | undefined): string {
  if (mode === "online") {
    return "Online consultation";
  }
  if (mode === "in_person") {
    return "In-person consultation";
  }
  return "Not listed";
}

function formatPaymentMethod(method: string | null | undefined): string {
  if (!method) {
    return "Not listed";
  }

  return method
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatAppointmentStatus(status: string | null | undefined): string {
  if (!status) {
    return "Not listed";
  }

  return status
    .replace(/_/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function createSafeFilenamePart(value: string): string {
  const cleaned = value.replace(/[^A-Za-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "");
  return cleaned || "consultation";
}

export async function downloadConsultationInvoicePdf(
  input: ConsultationInvoiceInput
): Promise<string> {
  const { jsPDF } = await import("jspdf");
  const { payment, receipt, doctor } = input;

  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentWidth = pageWidth - margin * 2;
  const labelWidth = 168;

  const appointment = payment.appointmentDetails;
  const patient = receipt.patient ?? payment.patientDetails;
  const currency = receipt.currency || payment.currency || "USD";

  const appointmentDate =
    appointment?.date ?? payment.appointmentDate ?? receipt.appointmentDate;
  const startTime =
    appointment?.startTime ?? payment.startTime ?? receipt.startTime;
  const endTime = appointment?.endTime ?? payment.endTime ?? receipt.endTime;
  const consultationMode =
    appointment?.consultationMode ??
    payment.consultationMode ??
    receipt.consultationMode;
  const appointmentStatus =
    appointment?.status ??
    payment.appointmentStatus ??
    "Not listed";
  const appointmentId =
    appointment?.id ??
    payment.appointmentId ??
    receipt.appointmentId ??
    "Not listed";
  const bookingReference = cleanValue(
    payment.bookingReference ?? receipt.bookingReference,
    appointmentId
  );
  const reason = cleanValue(appointment?.reason ?? null, "Not provided");

  const doctorName = cleanValue(
    doctor?.name ??
      doctor?.user?.name ??
      appointment?.doctor?.name ??
      receipt.doctor?.name,
    "Specialist"
  );
  const doctorSpecialty = cleanValue(
    doctor?.specialty ??
      doctor?.specialization ??
      appointment?.doctor?.specialization ??
      receipt.doctor?.specialization,
    "Not listed"
  );
  const doctorDepartment = cleanValue(
    doctor?.department?.name ??
      appointment?.department?.name ??
      receipt.department?.name,
    "Not listed"
  );
  const doctorLocation = cleanValue(
    doctor?.location ??
      appointment?.doctor?.location ??
      receipt.doctor?.location,
    "Not listed"
  );
  const doctorRegistration = cleanValue(
    doctor?.licenseNumber,
    "Not recorded in specialist profile"
  );

  const consultationFeeValue =
    appointment?.consultationFee ?? doctor?.consultationFee ?? null;
  const consultationFee =
    typeof consultationFeeValue === "number" &&
    Number.isFinite(consultationFeeValue)
      ? consultationFeeValue
      : null;
  const totalPaid = Number.isFinite(receipt.amount)
    ? receipt.amount
    : payment.amount;
  const adjustment =
    consultationFee !== null
      ? Math.round((totalPaid - consultationFee) * 100) / 100
      : null;

  const transactionReference = cleanValue(
    receipt.transactionReference ??
      receipt.transactionId ??
      payment.transactionReference ??
      payment.transactionId,
    "Not listed"
  );
  const paidAt =
    receipt.paidAt ?? receipt.paymentTimestamp ?? payment.paidAt ?? null;
  const issuedAt = receipt.issuedAt ?? new Date().toISOString();

  let y = 0;

  function ensureSpace(requiredHeight = 48) {
    if (y + requiredHeight > pageHeight - 62) {
      doc.addPage();
      y = 54;
    }
  }

  function drawSectionTitle(title: string) {
    ensureSpace(40);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(...BRAND);
    doc.text(title.toUpperCase(), margin, y);
    y += 7;
    doc.setDrawColor(...LINE);
    doc.setLineWidth(0.8);
    doc.line(margin, y, pageWidth - margin, y);
    y += 17;
  }

  function drawKeyValueRow(label: string, value: string) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(
      value,
      contentWidth - labelWidth
    ) as string[];
    const rowHeight = Math.max(14, lines.length * 12 + 2);

    ensureSpace(rowHeight + 4);
    doc.setTextColor(...MUTED);
    doc.setFont("helvetica", "normal");
    doc.text(label, margin, y);
    doc.setTextColor(...TEXT);
    doc.text(lines, margin + labelWidth, y);
    y += rowHeight + 3;
  }

  function drawFeeTableHeader() {
    ensureSpace(34);
    doc.setFillColor(...SOFT);
    doc.roundedRect(margin, y - 11, contentWidth, 24, 4, 4, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...MUTED);
    doc.text("DESCRIPTION", margin + 10, y + 4);
    doc.text("AMOUNT", pageWidth - margin - 10, y + 4, { align: "right" });
    y += 25;
  }

  function drawFeeRow(
    description: string,
    amount: string,
    emphasized = false
  ) {
    const rowHeight = 24;
    ensureSpace(rowHeight + 4);

    if (emphasized) {
      doc.setFillColor(...SOFT);
      doc.roundedRect(margin, y - 12, contentWidth, rowHeight, 4, 4, "F");
    }

    doc.setFont("helvetica", emphasized ? "bold" : "normal");
    doc.setFontSize(emphasized ? 11 : 10);
    doc.setTextColor(...TEXT);
    doc.text(description, margin + 10, y + 2);
    doc.text(amount, pageWidth - margin - 10, y + 2, { align: "right" });
    y += rowHeight;
  }

  // Header band
  doc.setFillColor(...BRAND);
  doc.rect(0, 0, pageWidth, 112, "F");

  doc.setTextColor(...HEADER_TEXT);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text("WeCare", margin, 46);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...HEADER_SUBTEXT);
  doc.text("Care coordination", margin, 62);

  doc.setTextColor(...HEADER_TEXT);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text("Consultation Invoice", pageWidth - margin, 46, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(...HEADER_SUBTEXT);
  doc.text(
    `Invoice ref: ${receipt.receiptNumber}`,
    pageWidth - margin,
    64,
    { align: "right" }
  );
  doc.text(
    `Issued: ${formatPdfDate(issuedAt)}`,
    pageWidth - margin,
    78,
    { align: "right" }
  );

  y = 142;
  doc.setFillColor(...STATUS_BG);
  doc.roundedRect(margin, y - 16, 210, 23, 6, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(...STATUS_TEXT);
  doc.text("PAID - VERIFIED BY WECARE-SERVER", margin + 10, y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(
    "Generated from verified backend payment data",
    pageWidth - margin,
    y,
    { align: "right" }
  );
  y += 28;

  // Billed to
  drawSectionTitle("Billed To");
  drawKeyValueRow("Patient name", cleanValue(patient?.name));
  drawKeyValueRow("Email", cleanValue(patient?.email));
  drawKeyValueRow("Phone", cleanValue(patient?.phone));

  // Appointment details
  drawSectionTitle("Appointment Details");
  drawKeyValueRow("Appointment ID", cleanValue(appointmentId));
  drawKeyValueRow("Booking reference", cleanValue(bookingReference));
  drawKeyValueRow(
    "Date and time",
    formatPdfAppointmentDateTime(appointmentDate, startTime, endTime)
  );
  drawKeyValueRow(
    "Consultation mode",
    formatConsultationMode(consultationMode)
  );
  drawKeyValueRow(
    "Department",
    cleanValue(
      appointment?.department?.name ?? receipt.department?.name
    )
  );
  drawKeyValueRow(
    "Appointment status",
    formatAppointmentStatus(appointmentStatus)
  );
  drawKeyValueRow("Reason for visit", reason);

  // Doctor details
  drawSectionTitle("Doctor Details");
  drawKeyValueRow("Specialist", doctorName);
  drawKeyValueRow("Specialty", doctorSpecialty);
  drawKeyValueRow("Department", doctorDepartment);
  drawKeyValueRow("Location", doctorLocation);
  drawKeyValueRow(
    "Doctor registration / license no.",
    doctorRegistration
  );

  // Fee breakdown
  drawSectionTitle("Fee Breakdown");
  drawFeeTableHeader();
  drawFeeRow(
    "Consultation fee (appointment record)",
    consultationFee !== null
      ? formatPdfMoney(consultationFee, currency)
      : "Not itemized"
  );
  drawFeeRow(
    "Additional charges / adjustments",
    adjustment !== null
      ? formatPdfMoney(adjustment, currency)
      : "Not itemized"
  );
  drawFeeRow(
    "Total paid (verified payment)",
    formatPdfMoney(totalPaid, currency),
    true
  );
  y += 4;
  ensureSpace(20);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...MUTED);
  doc.text(
    "Fee and payment amounts are taken from WeCare-Server appointment and payment records.",
    margin,
    y
  );
  y += 20;

  // Payment confirmation
  drawSectionTitle("Payment Confirmation");
  drawKeyValueRow("Payment status", "Paid (verified by WeCare-Server)");
  drawKeyValueRow("Receipt number", cleanValue(receipt.receiptNumber));
  drawKeyValueRow("Transaction reference", transactionReference);
  drawKeyValueRow(
    "Payment method",
    formatPaymentMethod(receipt.method ?? payment.method)
  );
  drawKeyValueRow("Paid at", formatPdfDate(paidAt, true));
  drawKeyValueRow("Payment ID", cleanValue(payment.id));

  y += 4;
  ensureSpace(44);
  doc.setFillColor(...SOFT);
  doc.roundedRect(margin, y - 10, contentWidth, 34, 5, 5, "F");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text(
    "Payment confirmation above reflects the verified WeCare-Server payment record and receipt.",
    margin + 10,
    y + 5
  );
  doc.text(
    "This invoice is a payment record for a consultation and is not a medical certificate.",
    margin + 10,
    y + 17
  );

  // Footer on every page
  const pageCount = doc.getNumberOfPages();
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(
      "WeCare consultation invoice - verified payment record",
      margin,
      pageHeight - 26
    );
    doc.text(
      `Page ${page} of ${pageCount}`,
      pageWidth - margin,
      pageHeight - 26,
      { align: "right" }
    );
  }

  const filename = `wecare-consultation-invoice-${createSafeFilenamePart(
    receipt.receiptNumber || bookingReference || payment.id
  )}.pdf`;
  doc.save(filename);
  return filename;
}
