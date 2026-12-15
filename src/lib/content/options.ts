export const slugPattern = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]*$/u;

type DatedPost = { date: string; slug: string };
export function compareNewest(a: DatedPost, b: DatedPost) {
  return b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug, "en");
}
