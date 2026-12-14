import { expect, test } from "vitest";
import { tagIndex, categoryUrl } from "../../src/lib/content/tags";
import { getPosts, summary } from "../../src/lib/content/posts";

test("counts each post once without synthesizing parents after edits", () => {
  const a = { tags: ["Math", "math/group", "math/geometry"] };
  const b = { tags: ["math/group"] };
  expect(tagIndex([a, b]).find((row) => row.tag === "Math")?.count).toBe(2);
  expect(tagIndex([b])).toEqual([{ tag: "math/group", count: 1 }]);
  expect(tagIndex([])).toEqual([]);
});
test("a tag round trips through query encoding", () => {
  const tag = "수학/군+환&체";
  expect(
    new URL(categoryUrl(tag), "https://example.org").searchParams.get("tag"),
  ).toBe(tag);
});
test("the browser receives summaries only", () => {
  const post = summary(getPosts()[0]);
  expect(post).not.toHaveProperty("content");
  expect(post).not.toHaveProperty("file");
});
