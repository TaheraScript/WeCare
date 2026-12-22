import { apiClient } from "../client";
import type {
  Prescription,
  PrescriptionCreateInput,
  PrescriptionResponse,
  PrescriptionsResponse,
  PrescriptionUpdateInput,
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

  create(
    input: PrescriptionCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Prescription>> {
    return mapApiResult(
      apiClient.post<PrescriptionResponse>(
        "/v1/prescriptions",
        input,
        options
      ),
      (response) => response.prescription
    );
  },

  update(
    prescriptionId: string,
    input: PrescriptionUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Prescription>> {
    return mapApiResult(
      apiClient.patch<PrescriptionResponse>(
        `/v1/prescriptions/${encodeURIComponent(prescriptionId)}`,
        input,
        options
      ),
      (response) => response.prescription
    );
  },
};
