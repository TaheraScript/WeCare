import { env } from "@/lib/env";

import { ApiError } from "./errors";

const configuredBaseUrl = env.apiUrl.trim().replace(/\/+$/, "");

export function getApiBaseUrl(): string {
  if (!configuredBaseUrl) {
    throw new ApiError(
      "NEXT_PUBLIC_API_URL is not configured. Add it to your environment file.",
      { code: "CONFIGURATION_ERROR" }
    );
  }

  return configuredBaseUrl;
}

export function isApiConfigured(): boolean {
  return configuredBaseUrl.length > 0;
}
