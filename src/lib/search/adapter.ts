import {
  settings,
  resultsFor,
  suggestTags,
  type SearchDocument,
} from "./query";

let records: Promise<SearchDocument[]> | undefined;
function documents() {
  return (records ??= fetch("/search-index.json")
    .then(async (response) => {
      if (!response.ok) throw Error("Search index unavailable");
      return response.json() as Promise<SearchDocument[]>;
    })
    .catch((error) => {
      records = undefined;
      throw error;
    }));
}

type Pagefind = {
  search: (query: string) => Promise<{
    results: { data: () => Promise<{ meta: { slug: string } }> }[];
  }>;
};
async function pagefindRank(query: string) {
  const path = "/pagefind/pagefind.js";
  const index: Pagefind = await import(
    /* webpackIgnore: true */ /* turbopackIgnore: true */ path
  );
  const { results } = await index.search(query);
  return Promise.all(results.map(async (hit) => (await hit.data()).meta.slug));
}

export async function lookup(query: string, params: URLSearchParams) {
  const options = settings(params);
  const posts = await documents();
  if (query.startsWith("#"))
    return { kind: "tags" as const, items: suggestTags(posts, query) };
  const ranked =
    options.engine === "pagefind" ? await pagefindRank(query) : undefined;
  return {
    kind: "posts" as const,
    items: resultsFor(posts, query, options, ranked),
    highlight: options.highlight,
  };
}
