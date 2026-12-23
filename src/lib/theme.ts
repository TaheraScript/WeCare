export const THEME_STORAGE_KEY = "wecare-theme";
export const THEME_CHANGE_EVENT = "wecare-theme-change";

export type Theme = "light" | "dark";

export const THEME_INIT_SCRIPT = `(function(){try{var key=${JSON.stringify(
  THEME_STORAGE_KEY
)};var stored=null;try{stored=window.localStorage.getItem(key);}catch(err){}var theme=stored==="dark"||stored==="light"?stored:(window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");var root=document.documentElement;root.classList.toggle("dark",theme==="dark");root.style.colorScheme=theme;}catch(error){}})();`;

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function getStoredTheme(): Theme | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(stored) ? stored : null;
  } catch {
    return null;
  }
}

export function getSystemTheme(): Theme {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

export function getPreferredTheme(): Theme {
  return getStoredTheme() ?? getSystemTheme();
}

export function getAppliedTheme(): Theme {
  if (typeof document === "undefined") {
    return "light";
  }

  return document.documentElement.classList.contains("dark")
    ? "dark"
    : "light";
}

export function applyTheme(
  theme: Theme,
  options: { persist?: boolean; notify?: boolean } = {}
): void {
  if (typeof document === "undefined") {
    return;
  }

  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;

  if (options.persist) {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
  }

  if (options.notify !== false) {
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }
}
