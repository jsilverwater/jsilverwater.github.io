"use client";

import { useState } from "react";
import { readTheme, themes, themeKey, type Theme } from "../lib/theme";

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === "browser") delete root.dataset.theme;
  else root.dataset.theme = theme;
  try {
    if (theme === "browser") localStorage.removeItem(themeKey);
    else localStorage.setItem(themeKey, theme);
  } catch {
    // A blocked storage API still allows a change for the current page.
  }
}

export function ThemeToggle() {
  const [choice, setChoice] = useState<Theme>("browser");
  return (
    <>
      <button
        type="button"
        className="theme-toggle"
        popoverTarget="theme-options"
        aria-label="Color theme"
        title="Color theme"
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
          <g className="monitor">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <path d="M12 17v4M8 21h8" />
          </g>
        </svg>
      </button>
      <div
        id="theme-options"
        popover="auto"
        role="group"
        aria-label="Color theme"
        onToggle={(event) => {
          if (event.newState === "open")
            setChoice(readTheme(document.documentElement.dataset.theme));
        }}
      >
        {(Object.keys(themes) as Theme[]).map((theme) => (
          <button
            key={theme}
            type="button"
            aria-pressed={choice === theme}
            popoverTarget="theme-options"
            popoverTargetAction="hide"
            onClick={() => {
              applyTheme(theme);
              setChoice(theme);
            }}
          >
            {themes[theme]}
            <span aria-hidden="true">{choice === theme ? "✓" : ""}</span>
          </button>
        ))}
      </div>
    </>
  );
}
