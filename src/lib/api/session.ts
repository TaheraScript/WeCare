import { getApiBaseUrl } from "./config";
import { ApiError } from "./errors";

export const SESSION_EXPIRED_EVENT = "wecare:session-expired";

const TOKEN_EXPIRY_SKEW_MS = 30_000;
const TOKEN_FETCH_SUPPRESSION_MS = 15_000;
const TOKEN_FETCH_TIMEOUT_MS = 10_000;

interface CachedToken {
  token: string;
  expiresAt: number | null;
}

export type UnauthorizedHandler = (error: ApiError) => void | Promise<void>;

let cachedToken: CachedToken | null = null;
let pendingTokenRequest: Promise<string | null> | null = null;
let suppressTokenFetchUntil = 0;
let unauthorizedHandler: UnauthorizedHandler | null = null;

function getJwtExpiry(token: string): number | null {
  try {
    const payloadSegment = token.split(".")[1];
    if (!payloadSegment) {
      return null;
    }

    const normalized = payloadSegment
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(payloadSegment.length / 4) * 4, "=");
    const payload = JSON.parse(atob(normalized)) as { exp?: unknown };

    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

function isTokenExpired(entry: CachedToken): boolean {
  if (entry.expiresAt === null) {
    return false;
  }

  return Date.now() >= entry.expiresAt - TOKEN_EXPIRY_SKEW_MS;
}

async function fetchTokenFromServer(): Promise<string | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TOKEN_FETCH_TIMEOUT_MS);

  try {
    const response = await fetch(`${getApiBaseUrl()}/auth/token`, {
      method: "GET",
      credentials: "include",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller.signal,
    });

    if (!response.ok) {
      cachedToken = null;
      return null;
    }

    const payload = (await response.json().catch(() => null)) as {
      token?: unknown;
    } | null;

    const token =
      typeof payload?.token === "string"
        ? payload.token
        : response.headers.get("set-auth-jwt");

    if (!token) {
      cachedToken = null;
      return null;
    }

    cachedToken = { token, expiresAt: getJwtExpiry(token) };
    suppressTokenFetchUntil = 0;
    return token;
  } catch {
    cachedToken = null;
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getAuthToken(options?: {
  forceRefresh?: boolean;
}): Promise<string | null> {
  if (typeof window === "undefined") {
    return null;
  }

  const forceRefresh = options?.forceRefresh === true;

  if (forceRefresh) {
    cachedToken = null;
    suppressTokenFetchUntil = 0;
  } else {
    if (cachedToken && !isTokenExpired(cachedToken)) {
      return cachedToken.token;
    }

    if (cachedToken && isTokenExpired(cachedToken)) {
      cachedToken = null;
    }

    if (Date.now() < suppressTokenFetchUntil) {
      return null;
    }
  }

  if (pendingTokenRequest) {
    return pendingTokenRequest;
  }

  const request = fetchTokenFromServer()
    .then((token) => {
      if (!token) {
        suppressTokenFetchUntil = Date.now() + TOKEN_FETCH_SUPPRESSION_MS;
      }
      return token;
    })
    .finally(() => {
      if (pendingTokenRequest === request) {
        pendingTokenRequest = null;
      }
    });

  pendingTokenRequest = request;
  return request;
}

export function clearAuthToken(): void {
  cachedToken = null;
  pendingTokenRequest = null;
  suppressTokenFetchUntil = 0;
}

export function setUnauthorizedHandler(
  handler: UnauthorizedHandler | null
): void {
  unauthorizedHandler = handler;
}

export function onSessionExpired(
  listener: (error: ApiError) => void
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  const eventListener = (event: Event) => {
    const detail = (event as CustomEvent<ApiError>).detail;
    if (detail) {
      listener(detail);
    }
  };

  window.addEventListener(SESSION_EXPIRED_EVENT, eventListener);

  return () => {
    window.removeEventListener(SESSION_EXPIRED_EVENT, eventListener);
  };
}

export function notifyUnauthorized(error: ApiError): void {
  clearAuthToken();

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent<ApiError>(SESSION_EXPIRED_EVENT, { detail: error })
    );
  }

  if (unauthorizedHandler) {
    Promise.resolve()
      .then(() => unauthorizedHandler?.(error))
      .catch(() => undefined);
  }
}
