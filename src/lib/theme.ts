export const themeKey = "blog.theme";

export const themes = {
  light: "Light",
  dark: "Dark",
  browser: "Browser settings",
};
export type Theme = keyof typeof themes;

export function readTheme(value: string | undefined): Theme {
  return value === "light" || value === "dark" ? value : "browser";
}

// Apply a saved choice before first paint. CSS handles the system preference.
export const themeScript = `try {
  const theme = localStorage.getItem("${themeKey}");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
  }
} catch {}`;
