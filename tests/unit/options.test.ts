import { test, expect, vi } from "vitest";
import { policy } from "../../src/lib/content/options";
import { readPosts } from "../../src/lib/content/posts";
import { checkImage } from "../../src/lib/content/images";

const example = (slug: string, title: string) => `---
slug: ${slug}
date: 2026-11-20
title: ${title}
description: demo
---
Hello`;
test("same day order can use slug or title", () => {
  const files = {
    "b.md": example("beta", "A"),
    "a.mdx": example("alpha", "Z"),
  };
  expect(
    readPosts(files, { ...policy, ties: "slug" }).map((p) => p.title),
  ).toEqual(["Z", "A"]);
  expect(
    readPosts(files, { ...policy, ties: "title" }).map((p) => p.title),
  ).toEqual(["A", "Z"]);
});
test("a Korean slug is optional and path separators never count as slugs", () => {
  const files = { "post.md": example("군론", "Groups") };
  expect(readPosts(files, { ...policy, slug: "unicode" })[0].slug).toBe("군론");
  expect(() => readPosts(files, { ...policy, slug: "ascii" })).toThrow("ASCII");
  expect(() => readPosts({ "post.md": example("../x", "Groups") })).toThrow(
    "post.md",
  );
});
test("missing graphics can stop the build or produce a warning", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    expect(() =>
      checkImage("/images/missing-example.png", "post.md", "error"),
    ).toThrow("Missing image");
    expect(
      checkImage("/images/missing-example.png", "post.md", "warn"),
    ).toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
    expect(() => checkImage("/images/../example.txt", "post.md")).toThrow(
      "expected",
    );
  } finally {
    warn.mockRestore();
  }
});
