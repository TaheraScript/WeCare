"use client";

import { useCallback, useState } from "react";

import type { ApiResult, ApiState } from "@/lib/api";

const INITIAL_STATE: ApiState<never> = {
  status: "idle",
  isLoading: false,
  data: null,
  error: null,
};

export function useApiAction<TArgs extends unknown[], TData>(
  action: (...args: TArgs) => Promise<ApiResult<TData>>
) {
  const [state, setState] = useState<ApiState<TData>>(INITIAL_STATE);

  const execute = useCallback(
    async (...args: TArgs): Promise<ApiResult<TData>> => {
      setState((previous) => ({
        status: "loading",
        isLoading: true,
        data:
          previous.status === "success" || previous.status === "error"
            ? previous.data
            : null,
        error: null,
      }));

      const result = await action(...args);

      if (result.success) {
        setState({
          status: "success",
          isLoading: false,
          data: result.data,
          error: null,
        });
      } else {
        setState((previous) => ({
          status: "error",
          isLoading: false,
          data: previous.status === "loading" ? previous.data : null,
          error: result.error,
        }));
      }

      return result;
    },
    [action]
  );

  const reset = useCallback(() => {
    setState(INITIAL_STATE);
  }, []);

  return { ...state, execute, reset };
}
