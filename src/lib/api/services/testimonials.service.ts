import { apiClient } from "../client";
import type {
  TestimonialsResponse,
  TestimonialsSummary,
  Testimonial,
} from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export interface TestimonialsPayload {
  testimonials: Testimonial[];
  summary: TestimonialsSummary;
}

export const testimonialsService = {
  list(options?: ApiServiceOptions): Promise<ApiResult<TestimonialsPayload>> {
    return mapApiResult(
      apiClient.get<TestimonialsResponse>("/v1/testimonials", {
        auth: false,
        ...options,
      }),
      (response) => ({
        testimonials: response.testimonials ?? [],
        summary: response.summary ?? {
          totalFeedback: 0,
          averageRating: 0,
          satisfactionRate: null,
          totalConsultations: 0,
        },
      })
    );
  },
};
