"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
} from "react";
import { parseTheme, themeStorageKey, type ThemePreference } from "@/lib/theme";

const themeEvent = "commerce-theme-change";
const ThemeContext = createContext<ThemePreference>("system");

function getTheme() {
  return parseTheme(document.documentElement.dataset.theme);
}

function getServerTheme(): ThemePreference {
  return "system";
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key !== themeStorageKey && event.key !== null) return;
    document.documentElement.dataset.theme = parseTheme(event.newValue);
    onChange();
  }
  window.addEventListener(themeEvent, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(themeEvent, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function setTheme(theme: ThemePreference) {
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(themeStorageKey, theme);
  } catch {
    // The current page still supports switching when storage is unavailable.
  }
  window.dispatchEvent(new Event(themeEvent));
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    function applyTheme() {
      // Read the bootstrap value even during the first hydration effect.
      const preference = getTheme();
      document.documentElement.classList.toggle(
        "dark",
        preference === "dark" || (preference === "system" && media.matches),
      );
    }
    applyTheme();
    media.addEventListener("change", applyTheme);
    return () => media.removeEventListener("change", applyTheme);
  }, [theme]);

  return <ThemeContext value={theme}>{children}</ThemeContext>;
}
