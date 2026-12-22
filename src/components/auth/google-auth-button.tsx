import { Loader2 } from "lucide-react";

import { GoogleIcon } from "@/components/shared/google-icon";
import { Button } from "@/components/ui/button";

interface GoogleAuthButtonProps {
  isLoading?: boolean;
  disabled?: boolean;
  label?: string;
  loadingLabel?: string;
  onClick: () => void;
}

export function GoogleAuthButton({
  isLoading = false,
  disabled = false,
  label = "Continue with Google",
  loadingLabel = "Connecting to Google...",
  onClick,
}: GoogleAuthButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      disabled={disabled || isLoading}
      onClick={onClick}
    >
      {isLoading ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <GoogleIcon className="size-4" />
      )}
      {isLoading ? loadingLabel : label}
    </Button>
  );
}
