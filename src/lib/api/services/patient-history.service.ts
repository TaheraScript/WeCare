import { apiClient } from "../client";
import type { PatientHistoryResponse } from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const patientHistoryService = {
  getByPatientId(
    patientId: string,
    options?: ApiServiceOptions
  ): Promise<ApiResult<Omit<PatientHistoryResponse, "success">>> {
    return mapApiResult(
      apiClient.get<PatientHistoryResponse>(
        `/patients/${encodeURIComponent(patientId)}/history`,
        options
      ),
      (response) => ({
        patient: response.patient,
        appointments: response.appointments,
        consultations: response.consultations,
        consultationNotes: response.consultationNotes,
        prescriptions: response.prescriptions,
        symptomLogs: response.symptomLogs,
      })
    );
  },
};
