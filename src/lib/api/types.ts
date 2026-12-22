import type { ApiError } from "./errors";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type QueryPrimitive = string | number | boolean;

export type QueryValue =
  | QueryPrimitive
  | null
  | undefined
  | Date
  | readonly QueryPrimitive[];

export type QueryParams = Record<string, QueryValue>;

export interface ApiRequestOptions
  extends Omit<RequestInit, "method" | "body" | "headers"> {
  headers?: HeadersInit;
  query?: QueryParams;
  body?: unknown;
  timeoutMs?: number;
  auth?: boolean;
  retryOnUnauthorized?: boolean;
}

export type ApiServiceOptions = Omit<
  ApiRequestOptions,
  "method" | "body" | "query"
>;

export type ApiResult<T> =
  | {
      success: true;
      status: number;
      data: T;
      headers: Headers;
    }
  | {
      success: false;
      status: number;
      error: ApiError;
      headers: Headers;
    };

export type ApiState<T> =
  | {
      status: "idle";
      isLoading: false;
      data: null;
      error: null;
    }
  | {
      status: "loading";
      isLoading: true;
      data: T | null;
      error: null;
    }
  | {
      status: "success";
      isLoading: false;
      data: T;
      error: null;
    }
  | {
      status: "error";
      isLoading: false;
      data: T | null;
      error: ApiError;
    };
