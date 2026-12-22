import { apiClient } from "../client";
import type {
  OperatorAnalytics,
  OperatorAnalyticsResponse,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export const analyticsService = {
  getOperator(options?: ApiServiceOptions): Promise<ApiResult<OperatorAnalytics>> {
    return mapApiResult(
      apiClient.get<OperatorAnalyticsResponse>("/analytics/operator", options),
      (response) => ({
        doctorId: response.doctorId,
        doctor: response.doctor,
        totalRevenue: response.totalRevenue,
        paidTransactions: response.paidTransactions,
        totalAppointments: response.totalAppointments,
        monthlyAppointmentVolume: response.monthlyAppointmentVolume,
        ratingsByDoctor: response.ratingsByDoctor,
        averageRating: response.averageRating,
        generatedAt: response.generatedAt,
      })
    );
  },
};
