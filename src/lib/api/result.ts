import type { ApiResult } from "./types";

export function mapApiResult<T, R>(
  result: Promise<ApiResult<T>>,
  map: (data: T) => R
): Promise<ApiResult<R>>;
export function mapApiResult<T, R>(
  result: ApiResult<T>,
  map: (data: T) => R
): ApiResult<R>;
export function mapApiResult<T, R>(
  result: ApiResult<T> | Promise<ApiResult<T>>,
  map: (data: T) => R
): ApiResult<R> | Promise<ApiResult<R>> {
  if (result instanceof Promise) {
    return result.then((resolved) => mapApiResult(resolved, map));
  }

  if (!result.success) {
    return result;
  }

  return {
    ...result,
    data: map(result.data),
  };
}
