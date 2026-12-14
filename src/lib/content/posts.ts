import matter from "gray-matter";
import { z } from "zod";
import { yamlTags } from "../markdown/inspect";
import { sources } from "./sources";
import { slugPattern, compareSlugs } from "./options";
import { checkImage } from "./images";

const required = z.string().trim().min(1);
const metadata = z.object({
  title: required,
  slug: required.regex(slugPattern),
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

export function newestFirst<T extends Post>(items: T[]) {
  return [...items].sort(
    (a, b) => b.date.localeCompare(a.date) || compareSlugs(a.slug, b.slug),
  );
}
export function readPosts(files: Record<string, string>): Article[] {
  const seen = new Map<string, string>();
  const entries = Object.entries(files).map(([file, source]): Article => {
    try {
      if (!/^---\r?\n/.test(source)) throw Error("Expected YAML");
      const { data, content } = matter(source);
      const post = metadata.parse(data);
      const key = post.slug.normalize().toLowerCase();
      if (seen.has(key))
        throw Error("Duplicate slug " + post.slug + " in " + seen.get(key));
      seen.set(key, file);
      if (post.thumbnail) post.thumbnail = checkImage(post.thumbnail, file);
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
  return newestFirst(entries);
}

export function getPosts() {
  return readPosts(sources());
}

export function summary(post: Article): Post {
  const { slug, title, date, description, lang, tags, thumbnail } = post;
  return { slug, title, date, description, lang, tags, thumbnail };
}
