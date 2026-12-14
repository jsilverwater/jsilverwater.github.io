import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { PostGrid } from "../../src/components/PostGrid";
import { getPosts, newestFirst } from "../../src/lib/content/posts";

const posts = getPosts();
test("sorting does not mutate the input", () => {
  const input = [posts[2], posts[0], posts[1]];
  expect(newestFirst(input)).toEqual(posts.slice(0, 3));
  expect(input[0]).toBe(posts[2]);
});
test("empty and single lists keep content separate from summaries", () => {
  const grid = (items: typeof posts) =>
    renderToStaticMarkup(createElement(PostGrid, { items }));
  expect(grid([])).toContain("No posts yet.");
  const single = grid([posts[0]]);
  expect(single).toContain(posts[0].description);
  expect(single).not.toContain(posts[0].content.trim().split("\n")[0]);
  expect(single.match(/<article/g)).toHaveLength(1);
});
