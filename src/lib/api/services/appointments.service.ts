import { apiClient } from "../client";
import type {
  Appointment,
  AppointmentAttendanceUpdateInput,
  AppointmentCancelInput,
  AppointmentCreateInput,
  AppointmentFeedbackInput,
  AppointmentResponse,
  AppointmentsResponse,
  AppointmentStatusUpdateInput,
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

  queue(options?: ApiServiceOptions): Promise<ApiResult<Appointment[]>> {
    return mapApiResult(
      apiClient.get<AppointmentsResponse>("/appointments/queue", options),
      (response) => response.appointments
    );
  },

  updateStatus(
    appointmentId: string,
    input: AppointmentStatusUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.patch<AppointmentResponse>(
        `/appointments/${encodeURIComponent(appointmentId)}/status`,
        input,
        options
      ),
      (response) => response.appointment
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

  submitFeedback(
    appointmentId: string,
    input: AppointmentFeedbackInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.patch<AppointmentResponse>(
        `/appointments/${encodeURIComponent(appointmentId)}/feedback`,
        input,
        options
      ),
      (response) => response.appointment
    );
  },

  updateAttendance(
    appointmentId: string,
    input: AppointmentAttendanceUpdateInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Appointment>> {
    return mapApiResult(
      apiClient.patch<AppointmentResponse>(
        `/appointments/${encodeURIComponent(appointmentId)}/attendance`,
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
