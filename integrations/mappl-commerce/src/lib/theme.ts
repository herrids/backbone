export type ThemePreference = "system" | "light" | "dark";

export const themeStorageKey = "mappl-theme";

export function parseTheme(value: string | null | undefined): ThemePreference {
  return value === "light" || value === "dark" ? value : "system";
}

// Run before the page paints so a saved dark theme never flashes light.
export const themeScript = `(() => {
  let theme = "system";
  try {
    const saved = localStorage.getItem("${themeStorageKey}");
    if (saved === "light" || saved === "dark") theme = saved;
  } catch {}
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle("dark", theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches));
})();`;
