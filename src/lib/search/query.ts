import { compareNewest } from "../content/options";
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
export function words(query: string) {
  return [...new Set(query.trim().toLowerCase().split(/\s+/).filter(Boolean))];
}

export function resultsFor(
  posts: SearchDocument[],
  query: string,
): SearchResult[] {
  const terms = words(query);
  if (!terms.length) return [];
  const results = posts.flatMap(({ body, ...post }) => {
    const title = post.title.toLowerCase();
    const text = body.toLowerCase();
    const tags = post.tags.map((tag) => tag.toLowerCase());
    let match = Infinity;
    for (const term of terms) {
      const index = text.indexOf(term);
      if (
        index < 0 &&
        !title.includes(term) &&
        !tags.some((tag) => tag.includes(term))
      )
        return [];
      if (index >= 0) match = Math.min(match, index);
    }
    const chars = Array.from(body);
    const offset =
      match === Infinity ? 0 : Array.from(body.slice(0, match)).length;
    const start = Math.max(0, Math.min(offset - 40, chars.length - 130));
    const snippet =
      (start ? "…" : "") +
      chars.slice(start, start + 130).join("") +
      (chars.length > start + 130 ? "…" : "");
    return [{ ...post, snippet }];
  });
  return results.sort(compareNewest);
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
