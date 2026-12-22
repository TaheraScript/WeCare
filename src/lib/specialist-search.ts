import type { Route } from "next";

export interface MedicalDepartment {
  name: string;
  slug: string;
  description: string;
}

export const MEDICAL_DEPARTMENTS = [
  {
    name: "Cardiology",
    slug: "cardiology",
    description: "Heart health, prevention, and follow-up care.",
  },
  {
    name: "Neurology",
    slug: "neurology",
    description: "Brain, nerve, and headache care from specialist teams.",
  },
  {
    name: "Pediatrics",
    slug: "pediatrics",
    description: "Care for infants, children, and young people.",
  },
  {
    name: "Dermatology",
    slug: "dermatology",
    description: "Skin, hair, and nail concerns handled with precision.",
  },
  {
    name: "Orthopedics",
    slug: "orthopedics",
    description: "Bones, joints, and movement recovery support.",
  },
  {
    name: "General Medicine",
    slug: "general-medicine",
    description: "Everyday health concerns and coordinated primary care.",
  },
] as const satisfies readonly MedicalDepartment[];

export type MedicalDepartmentName =
  (typeof MEDICAL_DEPARTMENTS)[number]["name"];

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
