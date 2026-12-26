import { apiClient } from "../client";
import type { Doctor } from "../models";
import { mapApiResult } from "../result";
import type { ApiResult, ApiServiceOptions } from "../types";

export type AiAssistantUrgency =
  | "emergency"
  | "urgent"
  | "routine"
  | "self_care";

export interface AiAssistantRequestInput {
  message: string;
}

export interface AiAssistantResult {
  summary: string;
  guidance: string[];
  recommendedDepartment: string | null;
  recommendedSpecialist: string | null;
  urgency: AiAssistantUrgency;
  redFlags: string[];
  suggestedSpecialists: Doctor[];
  disclaimer: string;
  isMedicalDiagnosis: boolean;
  advisoryOnly: boolean;
  generatedAt: string | null;
}

export interface AiAssistantApiResponse {
  success: true;
  reply?: string | null;
  answer?: string | null;
  summary?: string | null;
  guidance?: string[];
  recommendedDepartment?: string | null;
  recommendedSpecialist?: string | null;
  recommendedSpecialty?: string | null;
  urgency?: string | null;
  redFlags?: string[];
  suggestedSpecialists?: Doctor[] | null;
  disclaimer?: string | null;
  medicalDisclaimer?: string | null;
  isMedicalDiagnosis?: boolean;
  advisoryOnly?: boolean;
  generatedAt?: string | null;
}

const VALID_URGENCY: AiAssistantUrgency[] = [
  "emergency",
  "urgent",
  "routine",
  "self_care",
];

function cleanString(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map(cleanString)
    .filter((item): item is string => Boolean(item));
}

function normalizeUrgency(value: string | null): AiAssistantUrgency {
  if (value && (VALID_URGENCY as string[]).includes(value.toLowerCase())) {
    return value.toLowerCase() as AiAssistantUrgency;
  }

  return "routine";
}

export const aiService = {
  ask(
    input: AiAssistantRequestInput,
    options?: ApiServiceOptions
  ): Promise<ApiResult<AiAssistantResult>> {
    return mapApiResult(
      apiClient.post<AiAssistantApiResponse>(
        "/v1/ai/health-assistant",
        { message: input.message },
        { auth: false, ...options }
      ),
      (response) => {
        const guidance = cleanStringArray(response.guidance);
        const summary =
          cleanString(response.summary) ??
          cleanString(response.reply) ??
          cleanString(response.answer) ??
          guidance[0] ??
          "";

        return {
          summary,
          guidance: guidance.length > 0 ? guidance : summary ? [summary] : [],
          recommendedDepartment: cleanString(
            response.recommendedDepartment
          ),
          recommendedSpecialist:
            cleanString(response.recommendedSpecialist) ??
            cleanString(response.recommendedSpecialty),
          urgency: normalizeUrgency(cleanString(response.urgency)),
          redFlags: cleanStringArray(response.redFlags),
          suggestedSpecialists: Array.isArray(response.suggestedSpecialists)
            ? response.suggestedSpecialists
            : [],
          disclaimer:
            cleanString(response.disclaimer) ??
            cleanString(response.medicalDisclaimer) ??
            "",
          isMedicalDiagnosis: response.isMedicalDiagnosis === true,
          advisoryOnly: response.advisoryOnly !== false,
          generatedAt: cleanString(response.generatedAt),
        };
      }
    );
  },
};
