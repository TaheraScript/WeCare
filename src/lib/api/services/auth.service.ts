import { apiClient } from "../client";
import type { AuthMeResponse, AuthUser } from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const authService = {
  me(options?: ApiServiceOptions): Promise<ApiResult<AuthUser>> {
    return mapApiResult(
      apiClient.get<AuthMeResponse>("/v1/auth/me", options),
      (response) => response.user
    );
  },
};
