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
  specialty?: string | null;
  location?: string | null;
}

export function buildSpecialistSearchHref(
  params: SpecialistSearchParams = {}
): Route {
  const search = new URLSearchParams();
  const specialty = params.specialty?.trim();
  const location = params.location?.trim();

  if (specialty && specialty.toLowerCase() !== "all") {
    search.set("specialty", specialty);
  }

  if (location) {
    search.set("location", location);
  }

  const query = search.toString();
  return (query ? `/specialists?${query}` : "/specialists") as Route;
}
