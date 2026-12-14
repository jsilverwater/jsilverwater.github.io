export const slugPattern = /^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]*$/u;

export function compareSlugs(a: string, b: string) {
  return a.localeCompare(b, "en");
}
