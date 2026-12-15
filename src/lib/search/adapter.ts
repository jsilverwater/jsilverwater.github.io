import { resultsFor, suggestTags, type SearchDocument } from "./query";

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

export async function lookup(query: string) {
  const posts = await documents();
  if (query.startsWith("#"))
    return { kind: "tags" as const, items: suggestTags(posts, query) };
  return {
    kind: "posts" as const,
    items: resultsFor(posts, query),
  };
}
