export {
  ApiClient,
  apiClient,
  createApiClient,
  type ApiClientConfig,
} from "./client";
export { getApiBaseUrl, isApiConfigured } from "./config";
export {
  ApiError,
  createApiErrorFromResponse,
  getApiErrorCodeForStatus,
  normalizeUnknownError,
  type ApiErrorCode,
  type ApiErrorInit,
} from "./errors";
export {
  SESSION_EXPIRED_EVENT,
  clearAuthToken,
  getAuthToken,
  notifyUnauthorized,
  onSessionExpired,
  setUnauthorizedHandler,
  type UnauthorizedHandler,
} from "./session";
export { mapApiResult } from "./result";
export * from "./models";
export * from "./services";
export type {
  ApiRequestOptions,
  ApiResult,
  ApiServiceOptions,
  ApiState,
  HttpMethod,
  QueryParams,
  QueryPrimitive,
  QueryValue,
} from "./types";
