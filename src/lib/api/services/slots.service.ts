import { apiClient } from "../client";
import type {
  AppointmentSlot,
  SlotCreateInput,
  SlotListParams,
  SlotResponse,
  SlotsResponse,
  SlotUpdateInput,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const slotsService = {
  list(
    params: SlotListParams = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<AppointmentSlot[]>> {
    return mapApiResult(
      apiClient.get<SlotsResponse>("/slots", {
        ...options,
        query: {
          doctor: params.doctor,
          date: params.date,
          status: params.status,
          consultationMode: params.consultationMode,
        },
      }),
      (response) => response.slots
    );
  },

  listMine(
    params: SlotListParams = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<AppointmentSlot[]>> {
    return mapApiResult(
      apiClient.get<SlotsResponse>("/slots/me", {
        ...options,
        query: {
          date: params.date,
          status: params.status,
          consultationMode: params.consultationMode,
        },
      }),
      (response) => response.slots
    );
  },

  getById(
    slotId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AppointmentSlot>> {
    return mapApiResult(
      apiClient.get<SlotResponse>(
        `/slots/${encodeURIComponent(slotId)}`,
        options
      ),
      (response) => response.slot
    );
  },

  create(
    input: SlotCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AppointmentSlot>> {
    return mapApiResult(
      apiClient.post<SlotResponse>("/slots", input, options),
      (response) => response.slot
    );
  },

  update(
    slotId: string,
    input: SlotUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AppointmentSlot>> {
    return mapApiResult(
      apiClient.patch<SlotResponse>(
        `/slots/${encodeURIComponent(slotId)}`,
        input,
        options
      ),
      (response) => response.slot
    );
  },

  remove(
    slotId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AppointmentSlot>> {
    return mapApiResult(
      apiClient.delete<SlotResponse>(
        `/slots/${encodeURIComponent(slotId)}`,
        options
      ),
      (response) => response.slot
    );
  },
};
