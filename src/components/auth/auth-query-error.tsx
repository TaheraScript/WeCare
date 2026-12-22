"use client";

import { useSearchParams } from "next/navigation";

import { FormAlert } from "./form-alert";

export function AuthQueryError() {
  const searchParams = useSearchParams();
  const error = searchParams.get("error");

  if (!error) {
    return null;
  }

  const message = error.toLowerCase().includes("access_denied")
    ? "Google sign-in was cancelled. You can try again whenever you're ready."
    : "Google sign-in could not be completed. Please try again.";

  return <FormAlert title="Google sign-in failed" message={message} />;
}
