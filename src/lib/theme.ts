export const themeKey = "blog.theme";

export type Theme = "light" | "dark" | "browser";

export function nextTheme(value: string | undefined): Theme {
  if (value === "light") return "dark";
  if (value === "dark") return "browser";
  return "light";
}

// Apply a saved choice before first paint. CSS handles the system preference.
export const themeScript = `try {
  const theme = localStorage.getItem("${themeKey}");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
  }
} catch {}`;
