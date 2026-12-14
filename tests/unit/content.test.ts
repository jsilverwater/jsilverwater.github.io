import { matchesTag } from "../../src/lib/markdown/inspect";
import { renderFixture } from "../content/render";
import { readPosts as inspect } from "../../src/lib/content/posts";
import { expect, test } from "vitest";
const sample = `---
title: 군론
date: 2026-12-14
description: 연습
slug: group-theory
extra: ignored
---
# 군론`;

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

test.each(["title", "slug", "description"])("rejects missing %s", (key) => {
  const source = sample
    .split("\n")
    .filter((line) => !line.startsWith(key + ":"))
    .join("\n");
  expect(() => inspect({ "a.md": source })).toThrow("a.md:");
});

test("malformed YAML identifies the source file", () => {
  const invalid = sample.replace("extra: ignored", "tags: [");
  expect(() => inspect({ "a.md": invalid })).toThrow("a.md:");
});

test.each(["md", "mdx"] as const)(
  "only YAML tags classify a %s post",
  async (format) => {
    const article =
      sample.replace(
        "extra: ignored",
        "tags: [Algebra, algebra, 군론, math/group, y1984]",
      ) +
      "\n\n#본문태그 #math/other\n\n`#inline` $#formula$\n\n```bash\n#ignored\n```";
    const [post] = inspect({ ["sample." + format]: article });
    expect(post.tags).toEqual(["Algebra", "군론", "math/group", "y1984"]);
    expect(matchesTag(post.tags, "#math")).toBe(true);
    expect(matchesTag(post.tags, "#본문태그")).toBe(false);
    const html = await renderFixture(format, post.content);
    expect(html).toContain("#본문태그 #math/other");
    expect(html).not.toContain("tags:");
  },
);

test.each(["", "tags: []"])(
  "does not infer missing or empty %s from prose",
  (field) => {
    const [post] = inspect({
      "sample.md": sample.replace("extra: ignored", field) + "\n#Algebra",
    });
    expect(post.tags).toEqual([]);
  },
);

test("a YAML block list preserves nested tags and first spelling", () => {
  const [post] = inspect({
    "sample.md": sample.replace(
      "extra: ignored",
      "tags:\n  - Math/Group\n  - math/group\n  - 수학/대수\n  - 📚",
    ),
  });
  expect(post.tags).toEqual(["Math/Group", "수학/대수", "📚"]);
});

test.each(["[1984]", "['1984']", "['two words']", "[math//group]"])(
  "rejects malformed tag entries in %s",
  (list) => {
    expect(() =>
      inspect({ "a.md": sample.replace("extra: ignored", "tags: " + list) }),
    ).toThrow("a.md:");
  },
);
