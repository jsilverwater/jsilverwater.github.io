export const themeKey = "blog.theme";

export function nextTheme(choice: string | undefined, prefersDark: boolean) {
  const dark = choice === "dark" || (choice !== "light" && prefersDark);
  return dark ? "light" : "dark";
}

// Apply a saved choice before first paint. CSS handles the system preference.
export const themeScript = `try {
  const theme = localStorage.getItem("${themeKey}");
  if (theme === "light" || theme === "dark") {
    document.documentElement.dataset.theme = theme;
  }
} catch {}`;
