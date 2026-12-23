"use client";

import { Toaster as SonnerToaster } from "sonner";

import { useTheme } from "@/components/shared/theme-provider";

export function Toaster() {
  const { theme } = useTheme();

  return (
    <SonnerToaster
      position="top-right"
      theme={theme}
      richColors
      closeButton
      toastOptions={{ className: "font-sans" }}
    />
  );
}
