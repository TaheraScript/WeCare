import type {
  Gender,
  Profile,
  ProfileUpdateInput,
} from "@/lib/api/models";

export type ProfileGenderOption = Gender | "none";

export interface ProfileFormValues {
  name: string;
  phone: string;
  bio: string;
  dateOfBirth: string;
  gender: ProfileGenderOption;
  address: string;
}

export type ProfileFormField = keyof ProfileFormValues;
export type ProfileFormErrors = Partial<
  Record<ProfileFormField, string>
>;

export const PROFILE_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
] as const;

export const PROFILE_IMAGE_MAX_BYTES = 5 * 1024 * 1024;

const PHONE_PATTERN = /^\+?[0-9\s-]{7,20}$/;

function toDateInputValue(value: string | null): string {
  if (!value) {
    return "";
  }

  const match = /^(\d{4}-\d{2}-\d{2})/.exec(value);
  return match ? match[1] : "";
}

export function profileToFormValues(profile: Profile): ProfileFormValues {
  return {
    name: profile.name ?? "",
    phone: profile.phone ?? "",
    bio: profile.bio ?? "",
    dateOfBirth: toDateInputValue(profile.dateOfBirth),
    gender: profile.gender ?? "none",
    address: profile.address ?? "",
  };
}

export function validateProfileForm(
  values: ProfileFormValues
): ProfileFormErrors {
  const errors: ProfileFormErrors = {};

  const name = values.name.trim();
  if (!name) {
    errors.name = "Name is required.";
  } else if (name.length < 2) {
    errors.name = "Name must be at least 2 characters long.";
  } else if (name.length > 100) {
    errors.name = "Name must be 100 characters or fewer.";
  }

  const phone = values.phone.trim();
  if (phone && !PHONE_PATTERN.test(phone)) {
    errors.phone =
      "Enter a valid phone number using 7 to 20 digits, with optional +, spaces, or hyphens.";
  }

  if (values.bio.trim().length > 1000) {
    errors.bio = "Bio must be 1000 characters or fewer.";
  }

  if (
    values.dateOfBirth &&
    Number.isNaN(Date.parse(values.dateOfBirth))
  ) {
    errors.dateOfBirth = "Enter a valid date of birth.";
  }

  if (values.address.trim().length > 500) {
    errors.address = "Address must be 500 characters or fewer.";
  }

  return errors;
}

export function toProfileUpdateInput(
  values: ProfileFormValues
): ProfileUpdateInput {
  return {
    name: values.name.trim(),
    phone: values.phone.trim() || null,
    bio: values.bio.trim() || null,
    dateOfBirth: values.dateOfBirth || null,
    gender: values.gender === "none" ? null : values.gender,
    address: values.address.trim() || null,
  };
}

export function validateProfileImage(file: File): string | null {
  if (file.size === 0) {
    return "The selected image is empty.";
  }

  if (
    !PROFILE_IMAGE_TYPES.includes(
      file.type as (typeof PROFILE_IMAGE_TYPES)[number]
    )
  ) {
    return "Choose a JPEG, PNG, WEBP, or GIF image.";
  }

  if (file.size > PROFILE_IMAGE_MAX_BYTES) {
    return "Profile image must be 5 MB or smaller.";
  }

  return null;
}
