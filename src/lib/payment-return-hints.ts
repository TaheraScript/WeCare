const STORAGE_KEY = "wecare.payment-return-hints";
const MAX_HINT_AGE_MS = 30 * 60 * 1000;

export interface PaymentReturnHints {
  appointmentId?: string;
  paymentId?: string;
  sessionId?: string;
}

function cleanHint(value: unknown): string | undefined {
  if (typeof value !== "string") {
    return undefined;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

export function savePaymentReturnHints(hints: PaymentReturnHints): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        appointmentId: cleanHint(hints.appointmentId),
        paymentId: cleanHint(hints.paymentId),
        sessionId: cleanHint(hints.sessionId),
        savedAt: Date.now(),
      })
    );
  } catch {
    // Session storage can be unavailable in privacy-restricted browsers.
  }
}

export function readPaymentReturnHints(): PaymentReturnHints {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const record = parsed as Record<string, unknown>;
    const savedAt = Number(record.savedAt);
    if (!Number.isFinite(savedAt) || Date.now() - savedAt > MAX_HINT_AGE_MS) {
      window.sessionStorage.removeItem(STORAGE_KEY);
      return {};
    }

    return {
      appointmentId: cleanHint(record.appointmentId),
      paymentId: cleanHint(record.paymentId),
      sessionId: cleanHint(record.sessionId),
    };
  } catch {
    return {};
  }
}

export function clearPaymentReturnHints(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage cleanup failures.
  }
}

export function getSafeCheckoutUrl(
  value: string | null | undefined
): string | null {
  if (!value?.trim()) {
    return null;
  }

  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function redirectToStripeCheckout(url: string): boolean {
  const safeUrl = getSafeCheckoutUrl(url);
  if (!safeUrl) {
    return false;
  }

  window.location.assign(safeUrl);
  return true;
}
