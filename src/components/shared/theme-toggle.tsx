"use client";

import { Moon, Sun } from "lucide-react";

import { useTheme } from "@/components/shared/theme-provider";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const nextThemeLabel = isDark ? "light" : "dark";

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={`Switch to ${nextThemeLabel} theme`}
      title={`Switch to ${nextThemeLabel} theme`}
      aria-pressed={isDark}
      onClick={toggleTheme}
    >
      <Sun
        className="hidden size-5 dark:block"
        aria-hidden="true"
      />
      <Moon
        className="size-5 dark:hidden"
        aria-hidden="true"
      />
    </Button>
  );
}
