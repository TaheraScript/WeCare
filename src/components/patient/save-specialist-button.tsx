"use client";

import { useState } from "react";
import { Bookmark, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/components/auth/auth-provider";
import { useSavedSpecialists } from "@/components/patient/saved-specialists-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface SaveSpecialistButtonProps {
  doctorId: string;
  doctorName?: string;
  className?: string;
  size?: "default" | "sm";
  variant?: "default" | "outline" | "secondary" | "ghost";
  unsavedLabel?: string;
  savedLabel?: string;
}

export function SaveSpecialistButton({
  doctorId,
  doctorName,
  className,
  size = "sm",
  variant = "outline",
  unsavedLabel = "Save",
  savedLabel = "Saved",
}: SaveSpecialistButtonProps) {
  const { user } = useAuth();
  const { isSaved, saveDoctor, removeSaved, isLoading } =
    useSavedSpecialists();
  const [isPending, setIsPending] = useState(false);

  if (user?.role !== "patient") {
    return null;
  }

  const saved = isSaved(doctorId);
  const isBusy = isPending || isLoading;

  async function handleToggle() {
    if (isBusy) {
      return;
    }

    setIsPending(true);

    try {
      const result = saved
        ? await removeSaved({ doctorId })
        : await saveDoctor(doctorId);

      if (!result.success) {
        toast.error(result.error || "Unable to update saved specialists.");
        return;
      }

      if (saved) {
        toast.success("Specialist removed from your saved list.");
      } else if (result.alreadySaved) {
        toast.success("Specialist is already in your saved list.");
      } else {
        toast.success("Specialist saved to your saved list.");
      }
    } finally {
      setIsPending(false);
    }
  }

  const label = isLoading
    ? "Checking..."
    : isPending
      ? saved
        ? "Removing..."
        : "Saving..."
      : saved
        ? savedLabel
        : unsavedLabel;

  return (
    <Button
      type="button"
      variant={saved ? "secondary" : variant}
      size={size}
      className={cn(className)}
      disabled={isBusy}
      aria-pressed={saved}
      aria-busy={isBusy}
      aria-label={
        saved
          ? `Remove ${doctorName ?? "specialist"} from saved specialists`
          : `Save ${doctorName ?? "specialist"} to saved specialists`
      }
      onClick={() => {
        void handleToggle();
      }}
    >
      {isBusy ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <Bookmark
          className={cn("size-4", saved && "fill-current")}
          aria-hidden="true"
        />
      )}
      {label}
    </Button>
  );
}
