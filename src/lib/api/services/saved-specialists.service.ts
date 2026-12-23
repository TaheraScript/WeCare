import { apiClient } from "../client";
import type { Doctor } from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export interface SavedSpecialist {
  id: string;
  userId: string | null;
  patient?: string | null;
  doctorId: string | null;
  doctor: Doctor | null;
  specialist?: Doctor | null;
  savedAt: string | null;
  createdAt: string | null;
  updatedAt: string | null;
}

interface SavedSpecialistsResponse {
  success: true;
  count: number;
  savedSpecialists: SavedSpecialist[];
  specialists: SavedSpecialist[];
}

interface SavedSpecialistResponse {
  success: true;
  message?: string;
  savedSpecialist: SavedSpecialist;
  specialist?: SavedSpecialist;
  removed?: SavedSpecialist;
}

export const savedSpecialistsService = {
  listMine(
    options?: ApiServiceOptions
  ): Promise<ApiResult<SavedSpecialist[]>> {
    return mapApiResult(
      apiClient.get<SavedSpecialistsResponse>("/v1/saved-specialists", options),
      (response) => response.savedSpecialists
    );
  },

  save(
    doctorId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<SavedSpecialist>> {
    return mapApiResult(
      apiClient.post<SavedSpecialistResponse>(
        "/v1/saved-specialists",
        { doctorId },
        options
      ),
      (response) => response.savedSpecialist
    );
  },

  removeById(
    savedId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<SavedSpecialist | null>> {
    return mapApiResult(
      apiClient.delete<SavedSpecialistResponse>(
        `/v1/saved-specialists/${encodeURIComponent(savedId)}`,
        options
      ),
      (response) =>
        response.savedSpecialist ?? response.removed ?? response.specialist ?? null
    );
  },

  removeByDoctorId(
    doctorId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<SavedSpecialist | null>> {
    return mapApiResult(
      apiClient.delete<SavedSpecialistResponse>(
        `/v1/saved-specialists/doctor/${encodeURIComponent(doctorId)}`,
        options
      ),
      (response) =>
        response.savedSpecialist ?? response.removed ?? response.specialist ?? null
    );
  },
};
