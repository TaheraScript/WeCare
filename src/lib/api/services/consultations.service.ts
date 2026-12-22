import { apiClient } from "../client";
import type {
  ConsultationNote,
  ConsultationsResponse,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const consultationsService = {
  list(options?: ApiServiceOptions): Promise<ApiResult<ConsultationNote[]>> {
    return mapApiResult(
      apiClient.get<ConsultationsResponse>("/v1/consultations", options),
      (response) => response.consultations
    );
  },
};
