function choice<T extends string>(name: string, options: readonly T[]): T {
  const value = process.env[name];
  if (!value) return options[0];
  const selected = options.find((option) => option === value);
  if (!selected) throw Error(name + " must be one of " + options.join(", "));
  return selected;
}

export const policy = {
  ties: choice("BLOG_TIES", ["slug", "title"]),
  slug: choice("BLOG_SLUG", ["unicode", "ascii"]),
  missing: choice("BLOG_MISSING_IMAGE", ["error", "warn"]),
  future: choice("BLOG_FUTURE", ["include", "omit"]),
};
