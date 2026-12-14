import matter from "gray-matter";
import { z } from "zod";
import { yamlTags } from "../markdown/inspect";
import { sources } from "./sources";
import { policy } from "./options";
import { checkImage } from "./images";

const required = z.string().trim().min(1);
const metadata = z.object({
  title: required,
  slug: required.regex(/^[\p{L}\p{N}][\p{L}\p{M}\p{N}_-]*$/u),
  date: z
    .union([z.date(), z.iso.date()])
    .transform((value) =>
      typeof value === "string" ? value : value.toISOString().slice(0, 10),
    ),
  description: required,
  tags: yamlTags,
  lang: required.default("ko"),
  thumbnail: required.optional(),
});
export type Post = z.output<typeof metadata>;
export type Article = Post & {
  content: string;
  file: string;
  format: "md" | "mdx";
};

export function newestFirst<T extends Post>(items: T[], ties = policy.ties) {
  return [...items].sort(
    (a, b) =>
      b.date.localeCompare(a.date) ||
      (ties === "title" ? a.title.localeCompare(b.title, "ko") : 0) ||
      a.slug.localeCompare(b.slug, "en"),
  );
}
export function readPosts(
  files: Record<string, string>,
  settings = policy,
): Article[] {
  const seen = new Map<string, string>();
  const entries = Object.entries(files).map(([file, source]): Article => {
    try {
      if (!/^---\r?\n/.test(source)) throw Error("Expected YAML");
      const { data, content } = matter(source);
      const post = metadata.parse(data);
      if (settings.slug === "ascii" && !/^[a-z0-9-]+$/.test(post.slug))
        throw Error("Invalid ASCII slug");
      const key = post.slug.normalize().toLowerCase();
      if (seen.has(key))
        throw Error("Duplicate slug " + post.slug + " in " + seen.get(key));
      seen.set(key, file);
      if (post.thumbnail)
        post.thumbnail = checkImage(post.thumbnail, file, settings.missing);
      return {
        ...post,
        content,
        file,
        format: /\.mdx$/i.test(file) ? "mdx" : "md",
      };
    } catch (cause) {
      throw Error(
        file + ": " + (cause instanceof Error ? cause.message : String(cause)),
        { cause },
      );
    }
  });
  const today = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Asia/Seoul",
  }).format(new Date());
  return newestFirst(
    entries.filter((p) => settings.future === "include" || p.date <= today),
    settings.ties,
  );
}

export function getPosts() {
  return readPosts(sources());
}

export function summary(post: Article): Post {
  const { slug, title, date, description, lang, tags, thumbnail } = post;
  return { slug, title, date, description, lang, tags, thumbnail };
}
