import { apiClient } from "../client";
import type {
  Prescription,
  PrescriptionsResponse,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const prescriptionsService = {
  list(options?: ApiServiceOptions): Promise<ApiResult<Prescription[]>> {
    return mapApiResult(
      apiClient.get<PrescriptionsResponse>("/v1/prescriptions", options),
      (response) => response.prescriptions
    );
  },
};
