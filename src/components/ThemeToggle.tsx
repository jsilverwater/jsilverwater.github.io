"use client";

import { nextTheme, themeKey } from "../lib/theme";

function toggleTheme() {
  const root = document.documentElement;
  const theme = nextTheme(
    root.dataset.theme,
    window.matchMedia("(prefers-color-scheme: dark)").matches,
  );
  root.dataset.theme = theme;
  try {
    localStorage.setItem(themeKey, theme);
  } catch {
    // A blocked storage API still allows a change for the current page.
  }
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggleTheme}
      aria-label="Toggle color theme"
      title="Toggle color theme"
    >
      <svg
        aria-hidden="true"
        width="21"
        height="21"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path
          className="moon"
          d="M20.5 14A8.8 8.8 0 0 1 10 3.5a8.8 8.8 0 1 0 10.5 10.5Z"
        />
        <g className="sun">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
        </g>
      </svg>
    </button>
  );
}
