"use client";

import {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import {
  THEME_CHANGE_EVENT,
  THEME_STORAGE_KEY,
  applyTheme,
  getAppliedTheme,
  getPreferredTheme,
  isTheme,
  type Theme,
} from "@/lib/theme";

interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function subscribeToTheme(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== THEME_STORAGE_KEY) {
      return;
    }

    const nextTheme = isTheme(event.newValue)
      ? event.newValue
      : getPreferredTheme();
    applyTheme(nextTheme, { persist: false, notify: false });
    callback();
  };

  const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const handleSystemChange = (event: MediaQueryListEvent) => {
    try {
      if (window.localStorage.getItem(THEME_STORAGE_KEY)) {
        return;
      }
    } catch {
      // Continue with system preference when storage is unavailable.
    }

    applyTheme(event.matches ? "dark" : "light", {
      persist: false,
      notify: false,
    });
    callback();
  };

  window.addEventListener(THEME_CHANGE_EVENT, callback);
  window.addEventListener("storage", handleStorage);
  mediaQuery.addEventListener?.("change", handleSystemChange);

  return () => {
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    window.removeEventListener("storage", handleStorage);
    mediaQuery.removeEventListener?.("change", handleSystemChange);
  };
}

function getServerTheme(): Theme {
  return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getAppliedTheme,
    getServerTheme
  );

  const setTheme = useCallback((nextTheme: Theme) => {
    applyTheme(nextTheme, { persist: true });
  }, []);

  const toggleTheme = useCallback(() => {
    applyTheme(getAppliedTheme() === "dark" ? "light" : "dark", {
      persist: true,
    });
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }

  return context;
}
