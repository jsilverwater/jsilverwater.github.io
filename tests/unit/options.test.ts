import { test, expect, vi } from "vitest";
import { readPosts } from "../../src/lib/content/posts";
import { checkImage } from "../../src/lib/content/images";

const example = (slug: string, title: string) => `---
slug: ${slug}
date: 2026-11-20
title: ${title}
description: demo
---
Hello`;
test("same day order uses slug regardless of title and input order", () => {
  const files = {
    "b.md": example("beta", "A"),
    "a.mdx": example("alpha", "Z"),
  };
  expect(readPosts(files).map((p) => p.title)).toEqual(["Z", "A"]);
});
test("a Korean slug is optional and path separators never count as slugs", () => {
  const files = { "post.md": example("군론", "Groups") };
  expect(readPosts(files)[0].slug).toBe("군론");
  expect(() => readPosts({ "post.md": example("../x", "Groups") })).toThrow(
    "post.md",
  );
});
test("missing graphics warn and invalid paths still stop the build", () => {
  const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
  try {
    expect(
      checkImage("/images/missing-example.png", "post.md"),
    ).toBeUndefined();
    expect(warn).toHaveBeenCalledOnce();
    expect(() => checkImage("/images/../example.txt", "post.md")).toThrow(
      "expected",
    );
  } finally {
    warn.mockRestore();
  }
});
