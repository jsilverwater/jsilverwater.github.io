import matter from "gray-matter";
import { z } from "zod";
import { unified } from "unified";
import parse from "remark-parse";
import math from "remark-math";
import { visit } from "unist-util-visit";
import { expect, test } from "vitest";

const required = z.string().trim().min(1);
const metadata = z.object({
  title: required,
  slug: required,
  date: z.union([z.date(), z.iso.date()]),
  description: required,
  lang: required.default("ko"),
  thumbnail: required.optional(),
});

const sample = `---
title: 군론
date: 2026-12-14
description: 연습
slug: group-theory
extra: ignored
---
# 군론`;

function inspect(files: Record<string, string>) {
  const slugs = new Set<string>();
  return Object.entries(files).map(([path, source]) => {
    try {
      if (!/^---\r?\n/.test(source)) throw Error("Expected YAML");
      const { data } = matter(source);
      const post = metadata.parse(data);
      if (slugs.has(post.slug)) throw Error("Duplicate slug");
      slugs.add(post.slug);
      return post;
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      throw new Error(`${path}: ${message}`, { cause });
    }
  });
}

test("metadata defaults to ko and discards unused properties", () => {
  const [post] = inspect({ "a.md": sample });
  expect(post.lang).toBe("ko");
  expect(post).not.toHaveProperty("extra");
});

test("duplicate slugs across extensions identify the second file", () => {
  expect(() => inspect({ "a.md": sample, "b.mdx": sample })).toThrow(
    "b.mdx: Duplicate slug",
  );
});

test.each(["title", "slug", "description", "date"])(
  "rejects missing %s",
  (key) => {
    const source = sample
      .split("\n")
      .filter((line) => !line.startsWith(key + ":"))
      .join("\n");
    expect(() => inspect({ "a.md": source })).toThrow("a.md:");
  },
);

test("malformed YAML and invalid quoted dates are rejected", () => {
  for (const date of ["[", "'2026-02-30'"]) {
    expect(() =>
      inspect({ "a.md": sample.replace("2026-12-14", date) }),
    ).toThrow("a.md:");
  }
});

test("documents gray-matter's unresolved unquoted date rollover", () => {
  const { data } = matter(sample.replace("2026-12-14", "2026-02-30"));
  expect(data.date).toEqual(new Date("2026-03-02T00:00:00Z"));
});

test("collects tag candidates only from prose text nodes", () => {
  const tree = unified()
    .use(parse)
    .use(math)
    .parse(
      [
        "# Heading",
        "",
        "#군론 #Algebra #math/group #1984",
        "",
        "`#inline` $#formula$",
        "",
        "$$",
        "#blockMath",
        "$$",
        "",
        "```bash",
        "#ignored",
        "```",
      ].join("\n"),
    );
  const tags: string[] = [];
  visit(tree, "text", ({ value }) => {
    for (const [, tag] of value.matchAll(/(?:^|\s)#([\p{L}\p{N}_/-]+)/gu)) {
      if (!/^\p{N}+$/u.test(tag)) tags.push(tag);
    }
  });
  expect(tags).toEqual(["군론", "Algebra", "math/group"]);
});
