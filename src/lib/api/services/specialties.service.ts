import { apiClient } from "../client";
import type { Specialty, SpecialtiesResponse } from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const specialtiesService = {
  list(options?: ApiServiceOptions): Promise<ApiResult<Specialty[]>> {
    return mapApiResult(
      apiClient.get<SpecialtiesResponse>("/v1/specialties", {
        auth: false,
        ...options,
      }),
      (response) => response.specialties
    );
  },
};
