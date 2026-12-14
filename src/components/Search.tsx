"use client";
import { useEffect, useRef, useState } from "react";
import { categoryUrl } from "../lib/content/tags";
import { lookup } from "../lib/search/adapter";
import { segments } from "../lib/search/query";
import { PostDate } from "./PostGrid";
import "./search.css";

type ResponseData = Awaited<ReturnType<typeof lookup>>;

function highlight(text: string, query: string) {
  return segments(text, query).map(({ value, mark }, i) =>
    mark ? <mark key={i}>{value}</mark> : value,
  );
}

export function Search() {
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState("");
  const [open, setOpen] = useState(false);
  const [composing, setComposing] = useState(false);
  const [state, setState] = useState<{
    query: string;
    result?: ResponseData;
  }>();
  const query = value.trim();
  const active = !!query && open && !composing;
  const pending = state?.query !== query;
  const result = pending ? undefined : state?.result;

  useEffect(() => {
    if (!active) return;
    let live = true;
    const timer = setTimeout(() => {
      lookup(query, new URLSearchParams(window.location.search)).then(
        (result) => {
          if (live) setState({ query, result });
        },
        () => {
          if (live) setState({ query });
        },
      );
    }, 120);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [query, active]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
    };
  }, [open]);

  return (
    <div
      className="search"
      role="search"
      ref={root}
      onKeyDown={(event) => {
        if (event.nativeEvent.isComposing || composing) return;
        if (event.key === "Escape") {
          event.preventDefault();
          input.current?.focus();
          setOpen(false);
          return;
        }
        if (!active) return;
        const links = Array.from(root.current!.querySelectorAll("a"));
        if (event.key === "Enter" && event.target === input.current) {
          event.preventDefault();
          if (query.startsWith("#") && query.slice(1).trim()) {
            window.location.assign(categoryUrl(query.slice(1).trim()));
          } else links[0]?.click();
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          const index = links.findIndex((link) => link === event.target);
          const next = index + (event.key === "ArrowDown" ? 1 : -1);
          (links[next] ?? input.current)?.focus();
        }
      }}
    >
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        aria-hidden="true"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="10" cy="10" r="7" />
        <path d="m15 15 6 6" />
      </svg>
      <input
        type="search"
        ref={input}
        aria-label="Search posts"
        placeholder="Search"
        value={value}
        autoComplete="off"
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onClick={() => setOpen(true)}
        onCompositionStart={() => setComposing(true)}
        onCompositionEnd={() => setComposing(false)}
      />
      {active && (
        <section className="search-results" aria-label="Search results">
          <p role="status">
            {pending
              ? "Searching…"
              : !result
                ? "Search unavailable."
                : !result.items.length
                  ? "No results found."
                  : result.items.length +
                    (result.kind === "tags" ? " tag" : " result") +
                    (result.items.length === 1 ? "" : "s")}
          </p>
          {result?.kind === "tags"
            ? result.items.map(({ tag, count }) => (
                <a className="tag-result" key={tag} href={categoryUrl(tag)}>
                  #{tag}
                  <span>{count}</span>
                </a>
              ))
            : result?.items.map((post) => {
                const term = result.highlight ? query : "";
                return (
                  <a
                    className="post-result"
                    key={post.slug}
                    href={`/posts/${post.slug}/`}
                  >
                    <span
                      className="result-image"
                      style={
                        post.thumbnail
                          ? { backgroundImage: `url("${post.thumbnail}")` }
                          : undefined
                      }
                    />
                    <span>
                      <strong>{highlight(post.title, term)}</strong>
                      <PostDate date={post.date} />
                      {post.snippet && (
                        <span className="snippet">
                          {highlight(post.snippet, term)}
                        </span>
                      )}
                    </span>
                  </a>
                );
              })}
        </section>
      )}
    </div>
  );
}
