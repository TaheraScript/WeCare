export function formatPatientDate(
  value: string | null | undefined,
  options?: Intl.DateTimeFormatOptions
): string {
  if (!value) {
    return "Not listed";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
    ...options,
  }).format(date);
}

export function formatPatientDateTime(
  dateValue: string | null | undefined,
  timeValue: string | null | undefined
): string {
  const date = formatPatientDate(dateValue);
  if (!timeValue) {
    return date;
  }

  return `${date} · ${timeValue}`;
}

export function formatPatientMoney(
  amount: number,
  currency: string | null | undefined
): string {
  const safeCurrency = (currency || "USD").toUpperCase();

  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: safeCurrency,
      maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${safeCurrency}`;
  }
}

export function formatConsultationMode(
  mode: string | null | undefined
): string {
  if (mode === "online") {
    return "Online visit";
  }

  if (mode === "in_person") {
    return "In person";
  }

  return "Not listed";
}
