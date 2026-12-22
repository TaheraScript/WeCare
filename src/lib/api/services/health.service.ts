import { apiClient } from "../client";
import type { HealthResponse } from "../models";
import type { ApiResult, ApiServiceOptions } from "../types";

export const healthService = {
  check(options?: ApiServiceOptions): Promise<ApiResult<HealthResponse>> {
    return apiClient.get<HealthResponse>("/v1/health", {
      auth: false,
      ...options,
    });
  },
};
