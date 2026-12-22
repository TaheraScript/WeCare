export type ApiErrorCode =
  | "CONFIGURATION_ERROR"
  | "NETWORK_ERROR"
  | "TIMEOUT"
  | "ABORTED"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "SESSION_EXPIRED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "SERVER_ERROR"
  | "UNKNOWN";

const STATUS_CODE_MAP: Record<number, ApiErrorCode> = {
  400: "VALIDATION_ERROR",
  401: "UNAUTHORIZED",
  403: "FORBIDDEN",
  404: "NOT_FOUND",
  409: "CONFLICT",
  422: "VALIDATION_ERROR",
  429: "RATE_LIMITED",
};

export interface ApiErrorInit {
  status?: number;
  code?: ApiErrorCode;
  details?: unknown;
  payload?: unknown;
  cause?: unknown;
}

export function getApiErrorCodeForStatus(
  status: number
): ApiErrorCode {
  if (STATUS_CODE_MAP[status]) {
    return STATUS_CODE_MAP[status];
  }

  if (status >= 500) {
    return "SERVER_ERROR";
  }

  return "UNKNOWN";
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly details: unknown;
  readonly payload: unknown;

  constructor(message: string, init: ApiErrorInit = {}) {
    super(message, init.cause ? { cause: init.cause } : undefined);
    this.name = "ApiError";
    this.status = init.status ?? 0;
    this.code = init.code ?? getApiErrorCodeForStatus(this.status);
    this.details = init.details;
    this.payload = init.payload;
  }

  get isUnauthorized(): boolean {
    return (
      this.status === 401 ||
      this.code === "UNAUTHORIZED" ||
      this.code === "SESSION_EXPIRED"
    );
  }

  get isNetworkError(): boolean {
    return this.code === "NETWORK_ERROR" || this.code === "TIMEOUT";
  }
}

interface ErrorPayloadRecord {
  message?: unknown;
  error?: unknown;
  code?: unknown;
  details?: unknown;
  errors?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readMessageFromPayload(payload: unknown): string | null {
  if (typeof payload === "string") {
    const trimmed = payload.trim();
    return trimmed.length > 0 && !trimmed.startsWith("<") ? trimmed : null;
  }

  if (!isRecord(payload)) {
    return null;
  }

  const record = payload as ErrorPayloadRecord;

  if (typeof record.message === "string" && record.message.trim()) {
    return record.message.trim();
  }

  if (typeof record.error === "string" && record.error.trim()) {
    return record.error.trim();
  }

  if (isRecord(record.error)) {
    const nestedMessage = record.error.message;
    if (typeof nestedMessage === "string" && nestedMessage.trim()) {
      return nestedMessage.trim();
    }
  }

  return null;
}

function readCodeFromPayload(payload: unknown): string | null {
  if (!isRecord(payload)) {
    return null;
  }

  const code = payload.code;
  return typeof code === "string" ? code : null;
}

function readDetailsFromPayload(payload: unknown): unknown {
  if (!isRecord(payload)) {
    return undefined;
  }

  return payload.details ?? payload.errors;
}

export function createApiErrorFromResponse(
  status: number,
  statusText: string,
  payload: unknown,
  headers?: Headers
): ApiError {
  const message =
    readMessageFromPayload(payload) ||
    statusText ||
    `Request failed with status ${status}`;

  const isSessionExpired =
    status === 401 &&
    /expired|session/i.test(message) &&
    !/required/i.test(message);

  const code = isSessionExpired
    ? "SESSION_EXPIRED"
    : getApiErrorCodeForStatus(status);

  const payloadCode = readCodeFromPayload(payload);
  const details = readDetailsFromPayload(payload);

  return new ApiError(message, {
    status,
    code,
    details:
      details ??
      (payloadCode
        ? { code: payloadCode, retryAfter: headers?.get("retry-after") ?? undefined }
        : headers?.get("retry-after")
          ? { retryAfter: headers.get("retry-after") ?? undefined }
          : undefined),
    payload,
  });
}

export function normalizeUnknownError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (
    typeof DOMException !== "undefined" &&
    error instanceof DOMException &&
    error.name === "AbortError"
  ) {
    return new ApiError("The request was cancelled.", {
      code: "ABORTED",
      cause: error,
    });
  }

  if (error instanceof TypeError) {
    return new ApiError(
      "Unable to reach the server. Check your connection and try again.",
      { code: "NETWORK_ERROR", cause: error }
    );
  }

  if (error instanceof Error) {
    return new ApiError(error.message || "An unexpected error occurred.", {
      code: "UNKNOWN",
      cause: error,
    });
  }

  return new ApiError("An unexpected error occurred.", {
    code: "UNKNOWN",
    cause: error,
  });
}
