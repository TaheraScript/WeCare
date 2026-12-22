export const PASSWORD_MIN_LENGTH = 6;
export const PASSWORD_MAX_LENGTH = 128;

export const PASSWORD_POLICY_MESSAGE =
  "Password must be at least 6 characters long and include at least one uppercase and one lowercase letter.";

export const REGISTRATION_ROLES = [
  { value: "patient", label: "Patient" },
  { value: "operator", label: "Doctor / Operator" },
] as const;

export type RegistrationRole = (typeof REGISTRATION_ROLES)[number]["value"];

export interface PasswordRequirement {
  key: "length" | "lowercase" | "uppercase";
  label: string;
  met: boolean;
}

export interface RegistrationFormValues {
  name: string;
  email: string;
  password: string;
  role: string;
  imageUrl: string;
}

export type RegistrationField = keyof RegistrationFormValues;
export type RegistrationFieldErrors = Partial<
  Record<RegistrationField, string>
>;

export interface LoginFormValues {
  email: string;
  password: string;
}

export type LoginField = keyof LoginFormValues;
export type LoginFieldErrors = Partial<Record<LoginField, string>>;

const EMAIL_PATTERN = /^\S+@\S+\.\S+$/;

export function isRegistrationRole(value: string): value is RegistrationRole {
  return REGISTRATION_ROLES.some((role) => role.value === value);
}

export function getPasswordRequirements(
  password: string
): PasswordRequirement[] {
  return [
    {
      key: "length",
      label: `At least ${PASSWORD_MIN_LENGTH} characters`,
      met: password.length >= PASSWORD_MIN_LENGTH,
    },
    {
      key: "lowercase",
      label: "One lowercase letter",
      met: /[a-z]/.test(password),
    },
    {
      key: "uppercase",
      label: "One uppercase letter",
      met: /[A-Z]/.test(password),
    },
  ];
}

export function validateName(value: string): string | undefined {
  const name = value.trim();

  if (!name) {
    return "Name is required.";
  }

  if (name.length < 2) {
    return "Name must be at least 2 characters long.";
  }

  if (name.length > 100) {
    return "Name must be 100 characters or fewer.";
  }

  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const email = value.trim();

  if (!email) {
    return "Email is required.";
  }

  if (!EMAIL_PATTERN.test(email)) {
    return "Enter a valid email address.";
  }

  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) {
    return "Password is required.";
  }

  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters long.`;
  }

  if (value.length > PASSWORD_MAX_LENGTH) {
    return `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  }

  if (!/[a-z]/.test(value) || !/[A-Z]/.test(value)) {
    return PASSWORD_POLICY_MESSAGE;
  }

  return undefined;
}

export function validateProfileImageUrl(
  value: string
): string | undefined {
  const trimmed = value.trim();

  if (!trimmed) {
    return undefined;
  }

  try {
    const url = new URL(trimmed);

    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "Profile image URL must start with http:// or https://.";
    }
  } catch {
    return "Enter a valid profile image URL.";
  }

  return undefined;
}

export function validateRole(value: string): string | undefined {
  if (!isRegistrationRole(value)) {
    return "Choose Patient or Doctor / Operator.";
  }

  return undefined;
}

export function validateRegistration(
  values: RegistrationFormValues
): RegistrationFieldErrors {
  const errors: RegistrationFieldErrors = {};

  const nameError = validateName(values.name);
  if (nameError) {
    errors.name = nameError;
  }

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  const passwordError = validatePassword(values.password);
  if (passwordError) {
    errors.password = passwordError;
  }

  const roleError = validateRole(values.role);
  if (roleError) {
    errors.role = roleError;
  }

  const imageUrlError = validateProfileImageUrl(values.imageUrl);
  if (imageUrlError) {
    errors.imageUrl = imageUrlError;
  }

  return errors;
}

export function validateLogin(values: LoginFormValues): LoginFieldErrors {
  const errors: LoginFieldErrors = {};

  const emailError = validateEmail(values.email);
  if (emailError) {
    errors.email = emailError;
  }

  if (!values.password) {
    errors.password = "Password is required.";
  } else if (values.password.length > PASSWORD_MAX_LENGTH) {
    errors.password = `Password must be ${PASSWORD_MAX_LENGTH} characters or fewer.`;
  }

  return errors;
}

interface AuthErrorLike {
  message?: unknown;
  code?: unknown;
  statusText?: unknown;
}

export function isUnauthorizedAuthError(error: unknown): boolean {
  if (!error || typeof error !== "object") {
    return false;
  }

  const record = error as { status?: unknown; statusCode?: unknown };
  return record.status === 401 || record.statusCode === 401;
}

export function getAuthErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (!error) {
    return fallback;
  }

  const record = (
    typeof error === "object" ? error : null
  ) as AuthErrorLike | null;
  const code = typeof record?.code === "string" ? record.code : "";
  const message =
    typeof record?.message === "string"
      ? record.message.trim()
      : typeof record?.statusText === "string"
        ? record.statusText.trim()
        : "";

  const searchable = `${code} ${message}`.toLowerCase();

  if (searchable.includes("invalid_email_or_password")) {
    return "Incorrect email or password. Please try again.";
  }

  if (
    searchable.includes("user already exists") ||
    searchable.includes("already exists")
  ) {
    return "An account with this email already exists. Try logging in instead.";
  }

  if (searchable.includes("invalid email")) {
    return "Enter a valid email address.";
  }

  if (
    searchable.includes("password too short") ||
    searchable.includes("password_too_short")
  ) {
    return "Password is too short. Use a longer password containing uppercase and lowercase letters.";
  }

  if (
    searchable.includes("failed to fetch") ||
    searchable.includes("network error") ||
    searchable.includes("fetch failed")
  ) {
    return "Unable to reach the authentication service. Check your connection and try again.";
  }

  if (message) {
    return message;
  }

  return fallback;
}
