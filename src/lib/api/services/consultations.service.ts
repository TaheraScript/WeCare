import { apiClient } from "../client";
import type {
  ConsultationCreateInput,
  ConsultationNote,
  ConsultationResponse,
  ConsultationsResponse,
  ConsultationUpdateInput,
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

  create(
    input: ConsultationCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<ConsultationNote>> {
    return mapApiResult(
      apiClient.post<ConsultationResponse>(
        "/v1/consultations",
        input,
        options
      ),
      (response) => response.consultation
    );
  },

  download(
    consultationId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<string>> {
    return apiClient.get<string>(
      `/v1/consultations/${encodeURIComponent(consultationId)}/download`,
      {
        ...options,
        query: { format: "txt" },
      }
    );
  },

  update(
    consultationId: string,
    input: ConsultationUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<ConsultationNote>> {
    return mapApiResult(
      apiClient.patch<ConsultationResponse>(
        `/v1/consultations/${encodeURIComponent(consultationId)}`,
        input,
        options
      ),
      (response) => response.consultation
    );
  },
};
