import { matchesTag, tagIndex } from "../content/tags";

export interface SearchResult {
  title: string;
  slug: string;
  date: string;
  thumbnail?: string;
  tags: string[];
  snippet: string;
}
export type SearchDocument = Omit<SearchResult, "snippet"> & { body: string };
export type SearchOptions = {
  engine: "literal" | "pagefind";
  intro: boolean;
  latest: boolean;
  highlight: boolean;
};
export function settings(params: URLSearchParams): SearchOptions {
  return {
    engine: params.get("engine") === "pagefind" ? "pagefind" : "literal",
    intro: params.get("excerpt") !== "hide",
    latest: params.get("rank") === "latest",
    highlight: params.get("mark") !== "off",
  };
}

export function words(query: string) {
  return [...new Set(query.trim().toLowerCase().split(/\s+/).filter(Boolean))];
}

export function resultsFor(
  posts: SearchDocument[],
  query: string,
  options: SearchOptions,
  ranked?: string[],
): SearchResult[] {
  const terms = words(query);
  if (!terms.length) return [];
  const positions =
    ranked && new Map(ranked.map((slug, i) => [slug, ranked.length - i]));
  const results = posts.flatMap(({ body, ...post }) => {
    const title = post.title.toLowerCase();
    const text = body.toLowerCase();
    const tags = post.tags.map((tag) => tag.toLowerCase());
    let score = positions?.get(post.slug) ?? 0;
    let match = Infinity;
    if (positions && !score) return [];
    for (const term of terms) {
      const index = text.indexOf(term);
      const weight = title.includes(term)
        ? 5
        : tags.some((tag) => tag.includes(term))
          ? 3
          : index >= 0
            ? 1
            : 0;
      if (!positions && !weight) return [];
      if (!positions) score += weight;
      if (index >= 0) match = Math.min(match, index);
    }
    const chars = Array.from(body);
    const offset =
      match === Infinity ? 0 : Array.from(body.slice(0, match)).length;
    const start = Math.max(0, Math.min(offset - 40, chars.length - 130));
    const snippet =
      match === Infinity && !options.intro
        ? ""
        : (start ? "…" : "") +
          chars.slice(start, start + 130).join("") +
          (chars.length > start + 130 ? "…" : "");
    return [{ score, result: { ...post, snippet } }];
  });
  results.sort(
    (a, b) =>
      (options.latest ? 0 : b.score - a.score) ||
      b.result.date.localeCompare(a.result.date),
  );
  return results.map((row) => row.result);
}

export function suggestTags(posts: SearchDocument[], query: string) {
  const key = query.slice(1).trim();
  const matches = tagIndex(posts).filter(({ tag }) =>
    tag.toLowerCase().includes(key.toLowerCase()),
  );
  if (
    key &&
    !matches.some((row) => row.tag.toLowerCase() === key.toLowerCase())
  ) {
    const count = posts.filter((post) => matchesTag(post.tags, key)).length;
    if (count) matches.unshift({ tag: key, count });
  }
  return matches.sort(
    (a, b) =>
      Number(b.tag.toLowerCase() === key.toLowerCase()) -
      Number(a.tag.toLowerCase() === key.toLowerCase()),
  );
}

export function segments(text: string, query: string) {
  const parts: { value: string; mark: boolean }[] = [];
  const terms = words(query).sort((a, b) => b.length - a.length);
  const value = text.toLowerCase();
  let start = 0;
  for (let i = 0; i < text.length;) {
    const hit = terms.find((term) => value.startsWith(term, i));
    if (!hit) {
      i++;
      continue;
    }
    if (i > start) parts.push({ value: text.slice(start, i), mark: false });
    parts.push({ value: text.slice(i, i + hit.length), mark: true });
    i += hit.length;
    start = i;
  }
  if (start < text.length)
    parts.push({ value: text.slice(start), mark: false });
  return parts;
}
