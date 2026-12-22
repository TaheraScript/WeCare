import { getApiBaseUrl } from "./config";
import {
  ApiError,
  createApiErrorFromResponse,
  normalizeUnknownError,
} from "./errors";
import { getAuthToken, notifyUnauthorized } from "./session";
import type {
  ApiRequestOptions,
  ApiResult,
  HttpMethod,
  QueryParams,
  QueryPrimitive,
} from "./types";

const DEFAULT_TIMEOUT_MS = 20_000;

export interface ApiClientConfig {
  getAccessToken?: () => Promise<string | null> | string | null;
  refreshAccessToken?: () => Promise<string | null> | string | null;
  onUnauthorized?: (error: ApiError) => void | Promise<void>;
  defaultHeaders?: HeadersInit;
  credentials?: RequestCredentials;
  timeoutMs?: number;
  fetchImpl?: typeof fetch;
}

function formatQueryValue(value: QueryPrimitive | Date): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

function buildUrl(path: string, query?: QueryParams): string {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;

  let url: URL;
  try {
    url = new URL(`${getApiBaseUrl()}${normalizedPath}`);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      "The API base URL is invalid. Check NEXT_PUBLIC_API_URL.",
      { code: "CONFIGURATION_ERROR", cause: error }
    );
  }

  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value === undefined || value === null) {
        continue;
      }

      if (Array.isArray(value)) {
        for (const item of value as readonly QueryPrimitive[]) {
          url.searchParams.append(key, formatQueryValue(item));
        }
      } else {
        url.searchParams.append(
          key,
          formatQueryValue(value as QueryPrimitive | Date)
        );
      }
    }
  }

  return url.toString();
}

function mergeHeaders(
  defaultHeaders: HeadersInit | undefined,
  requestHeaders: HeadersInit | undefined
): Headers {
  const headers = new Headers(defaultHeaders);

  if (requestHeaders) {
    new Headers(requestHeaders).forEach((value, key) => {
      headers.set(key, value);
    });
  }

  return headers;
}

function isRawBody(body: unknown): body is BodyInit {
  return (
    typeof body === "string" ||
    (typeof FormData !== "undefined" && body instanceof FormData) ||
    (typeof Blob !== "undefined" && body instanceof Blob) ||
    (typeof URLSearchParams !== "undefined" &&
      body instanceof URLSearchParams) ||
    body instanceof ArrayBuffer ||
    ArrayBuffer.isView(body) ||
    (typeof ReadableStream !== "undefined" && body instanceof ReadableStream)
  );
}

function prepareBody(
  body: unknown,
  headers: Headers
): BodyInit | undefined {
  if (body === undefined || body === null) {
    return undefined;
  }

  if (isRawBody(body)) {
    return body;
  }

  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  return JSON.stringify(body);
}

async function parseResponseBody(response: Response): Promise<unknown> {
  if (response.status === 204 || response.status === 205) {
    return null;
  }

  const text = await response.text();
  if (!text.trim()) {
    return null;
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (contentType && !contentType.toLowerCase().includes("json")) {
    return text;
  }

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

export class ApiClient {
  private readonly getAccessToken?: ApiClientConfig["getAccessToken"];
  private readonly refreshAccessToken?: ApiClientConfig["refreshAccessToken"];
  private readonly onUnauthorized?: ApiClientConfig["onUnauthorized"];
  private readonly defaultHeaders?: HeadersInit;
  private readonly credentials?: RequestCredentials;
  private readonly timeoutMs: number;
  private readonly fetchImpl: typeof fetch;

  constructor(config: ApiClientConfig = {}) {
    this.getAccessToken = config.getAccessToken;
    this.refreshAccessToken = config.refreshAccessToken;
    this.onUnauthorized = config.onUnauthorized;
    this.defaultHeaders = config.defaultHeaders;
    this.credentials = config.credentials;
    this.timeoutMs = config.timeoutMs ?? DEFAULT_TIMEOUT_MS;
    this.fetchImpl = config.fetchImpl ?? fetch.bind(globalThis);
  }

  async request<T>(
    path: string,
    method: HttpMethod,
    options: ApiRequestOptions = {}
  ): Promise<ApiResult<T>> {
    return this.execute<T>(path, method, options, false);
  }

  get<T>(
    path: string,
    options?: ApiRequestOptions
  ): Promise<ApiResult<T>> {
    return this.request<T>(path, "GET", options);
  }

  post<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<ApiResult<T>> {
    return this.request<T>(path, "POST", { ...options, body });
  }

  put<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<ApiResult<T>> {
    return this.request<T>(path, "PUT", { ...options, body });
  }

  patch<T>(
    path: string,
    body?: unknown,
    options?: ApiRequestOptions
  ): Promise<ApiResult<T>> {
    return this.request<T>(path, "PATCH", { ...options, body });
  }

  delete<T>(
    path: string,
    options?: ApiRequestOptions
  ): Promise<ApiResult<T>> {
    return this.request<T>(path, "DELETE", options);
  }

  private failure<T>(
    status: number,
    error: ApiError,
    headers = new Headers()
  ): ApiResult<T> {
    return { success: false, status, error, headers };
  }

  private async execute<T>(
    path: string,
    method: HttpMethod,
    options: ApiRequestOptions,
    hasRetried: boolean
  ): Promise<ApiResult<T>> {
    const {
      body: rawBody,
      headers: optionHeaders,
      query,
      timeoutMs = this.timeoutMs,
      auth = true,
      retryOnUnauthorized = true,
      signal: externalSignal,
      ...requestInit
    } = options;

    let timedOut = false;

    try {
      const url = buildUrl(path, query);
      const headers = mergeHeaders(this.defaultHeaders, optionHeaders);

      if (!headers.has("Accept")) {
        headers.set("Accept", "application/json");
      }

      const body = prepareBody(rawBody, headers);
      const credentials =
        requestInit.credentials ??
        this.credentials ??
        (auth ? "include" : "omit");

      if (auth && !headers.has("Authorization")) {
        const token = await this.getAccessToken?.();
        if (token) {
          headers.set("Authorization", `Bearer ${token}`);
        }
      }

      const controller = new AbortController();
      const abortFromExternal = () => controller.abort();

      if (externalSignal) {
        if (externalSignal.aborted) {
          controller.abort();
        } else {
          externalSignal.addEventListener("abort", abortFromExternal, {
            once: true,
          });
        }
      }

      const timeoutId = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      let response: Response;

      try {
        response = await this.fetchImpl(url, {
          ...requestInit,
          method,
          headers,
          body,
          credentials,
          signal: controller.signal,
        });
      } finally {
        clearTimeout(timeoutId);
        externalSignal?.removeEventListener("abort", abortFromExternal);
      }

      const payload = await parseResponseBody(response);

      if (response.ok) {
        return {
          success: true,
          status: response.status,
          data: payload as T,
          headers: response.headers,
        };
      }

      const error = createApiErrorFromResponse(
        response.status,
        response.statusText,
        payload,
        response.headers
      );

      if (response.status === 401 && auth) {
        if (!hasRetried && retryOnUnauthorized) {
          const refreshedToken = await this.refreshAccessToken?.();

          if (refreshedToken) {
            return this.execute<T>(path, method, options, true);
          }
        }

        try {
          await this.onUnauthorized?.(error);
        } catch {
          // Unauthorized handlers must never mask the original API error.
        }
      }

      return this.failure<T>(response.status, error, response.headers);
    } catch (error) {
      if (timedOut) {
        return this.failure<T>(
          0,
          new ApiError("The request timed out. Please try again.", {
            code: "TIMEOUT",
            cause: error,
          })
        );
      }

      if (externalSignal?.aborted) {
        return this.failure<T>(
          0,
          new ApiError("The request was cancelled.", {
            code: "ABORTED",
            cause: error,
          })
        );
      }

      return this.failure<T>(0, normalizeUnknownError(error));
    }
  }
}

export function createApiClient(config: ApiClientConfig = {}): ApiClient {
  return new ApiClient(config);
}

export const apiClient = createApiClient({
  getAccessToken: () => getAuthToken(),
  refreshAccessToken: () => getAuthToken({ forceRefresh: true }),
  onUnauthorized: (error) => notifyUnauthorized(error),
});
