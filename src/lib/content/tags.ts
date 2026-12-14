export function matchesTag(tags: string[], query: string) {
  const key = query.replace(/^#/, "").toLowerCase();
  return (
    !!key &&
    tags.some((tag) => {
      const value = tag.toLowerCase();
      return value === key || value.startsWith(key + "/");
    })
  );
}

export function categoryUrl(tag: string) {
  return "/categories/?" + new URLSearchParams({ tag }).toString();
}

export function tagIndex(posts: { tags: string[] }[]) {
  const names = new Map<string, string>();
  const counts = new Map<string, number>();
  for (const { tags } of posts) {
    const keys = new Set<string>();
    for (const tag of tags) {
      const name = tag.toLowerCase();
      if (!names.has(name)) names.set(name, tag);
      const segments = name.split("/");
      for (let i = 1; i <= segments.length; i++)
        keys.add(segments.slice(0, i).join("/"));
    }
    for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return Array.from(names, ([key, tag]) => ({
    tag,
    count: counts.get(key) ?? 0,
  })).sort((a, b) => a.tag.localeCompare(b.tag, "ko"));
}
