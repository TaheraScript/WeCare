import type { Route } from "next";

export interface SpecialistSearchParams {
  search?: string | null;
  specialty?: string | null;
  condition?: string | null;
  department?: string | null;
  location?: string | null;
  minFee?: string | number | null;
  maxFee?: string | number | null;
  verified?: "verified" | "unverified" | null;
  sortBy?: string | null;
  order?: "asc" | "desc" | null;
  page?: number | null;
}

function appendIfPresent(
  search: URLSearchParams,
  key: string,
  value: string | number | null | undefined
) {
  if (value === null || value === undefined) {
    return;
  }

  const normalized = String(value).trim();
  if (normalized) {
    search.set(key, normalized);
  }
}

export function buildSpecialistSearchHref(
  params: SpecialistSearchParams = {}
): Route {
  const search = new URLSearchParams();
  const specialty = params.specialty?.trim();

  appendIfPresent(search, "search", params.search);
  if (specialty && specialty.toLowerCase() !== "all") {
    search.set("specialty", specialty);
  }
  appendIfPresent(search, "condition", params.condition);
  appendIfPresent(search, "department", params.department);
  appendIfPresent(search, "location", params.location);
  appendIfPresent(search, "minFee", params.minFee);
  appendIfPresent(search, "maxFee", params.maxFee);

  if (params.verified === "verified") {
    search.set("verified", "true");
  } else if (params.verified === "unverified") {
    search.set("verified", "false");
  }

  appendIfPresent(search, "sortBy", params.sortBy);
  appendIfPresent(search, "order", params.order);

  if (params.page && params.page > 1) {
    search.set("page", String(Math.floor(params.page)));
  }

  const query = search.toString();
  return (query ? `/specialists?${query}` : "/specialists") as Route;
}
