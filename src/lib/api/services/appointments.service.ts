import { apiClient } from "../client";
import type {
  Appointment,
  AppointmentCancelInput,
  AppointmentCreateInput,
  AppointmentResponse,
  AppointmentsResponse,
  AppointmentUpdateInput,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const appointmentsService = {
  book(
    input: AppointmentCreateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.post<AppointmentResponse>("/appointments", input, options),
      (response) => response.appointment
    );
  },

  list(options?: ApiServiceOptions): Promise<ApiResult<Appointment[]>> {
    return mapApiResult(
      apiClient.get<AppointmentsResponse>("/appointments", options),
      (response) => response.appointments
    );
  },

  cancel(
    appointmentId: string,
    input: AppointmentCancelInput = {},
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.patch<AppointmentResponse>(
        `/appointments/${encodeURIComponent(appointmentId)}/cancel`,
        input,
        options
      ),
      (response) => response.appointment
    );
  },

  getById(
    appointmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.get<AppointmentResponse>(
        `/appointments/${encodeURIComponent(appointmentId)}`,
        options
      ),
      (response) => response.appointment
    );
  },

  update(
    appointmentId: string,
    input: AppointmentUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.patch<AppointmentResponse>(
        `/appointments/${encodeURIComponent(appointmentId)}`,
        input,
        options
      ),
      (response) => response.appointment
    );
  },

  remove(
    appointmentId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.delete<AppointmentResponse>(
        `/appointments/${encodeURIComponent(appointmentId)}`,
        options
      ),
      (response) => response.appointment
    );
  },
};
