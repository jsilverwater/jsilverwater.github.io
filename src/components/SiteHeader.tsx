import { Search } from "./Search";
import { PostLink } from "./PostLink";
import Link from "next/link";
import { ThemeToggle } from "./ThemeToggle";

export const siteName = "Math & CS";

function MenuLinks() {
  return (
    <>
      <PostLink>Posts</PostLink>
      <a href="/about/">About</a>
    </>
  );
}

export function SiteHeader() {
  return (
    <header>
      <div className="frame masthead">
        <nav aria-label="Main">
          <div className="desktop-links">
            <MenuLinks />
          </div>
          <button
            type="button"
            className="menu-button"
            popoverTarget="mobile-links"
            aria-label="Menu"
          >
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              aria-hidden="true"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M3 6h18M3 12h18M3 18h18" />
            </svg>
          </button>
          <div id="mobile-links" popover="auto">
            <MenuLinks />
          </div>
        </nav>
        <Link href="/" className="brand" aria-label={siteName + " home"}>
          <svg
            width="32"
            height="32"
            viewBox="0 0 32 32"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <ellipse
              cx="16"
              cy="16"
              rx="15"
              ry="7"
              transform="rotate(-45 16 16)"
            />
            <ellipse
              cx="16"
              cy="16"
              rx="15"
              ry="7"
              transform="rotate(45 16 16)"
            />
            <circle
              cx="16"
              cy="16"
              r="3.5"
              fill="var(--accent)"
              stroke="none"
            />
          </svg>
          <span>{siteName}</span>
        </Link>
        <Search />
        <ThemeToggle />
      </div>
    </header>
  );
}
