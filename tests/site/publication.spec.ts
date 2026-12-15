import { test, expect } from "@playwright/test";
import { readPosts } from "../../src/lib/content/posts";
import { sources } from "../../src/lib/content/sources";
import { indexDocument } from "../../src/lib/search/indexer";

test("export matches the publication folder and serves its article links", async ({
  page,
  request,
}) => {
  expect(process.env.BLOG_TEST_FIXTURES).not.toBe("1");
  const posts = readPosts(sources("content/posts"));
  const response = await request.get("/search-index.json");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual(posts.map(indexDocument));
  for (const [path, items] of [
    ["/", posts.slice(0, 3)],
    ["/posts/", posts],
  ] as const) {
    const result = await page.goto(path);
    expect(result?.ok()).toBe(true);
    expect(
      await page
        .locator(".post-card h2 a")
        .evaluateAll((links) => links.map((link) => link.getAttribute("href"))),
    ).toEqual(items.map((post) => "/posts/" + post.slug + "/"));
  }
  if (!posts.length) {
    await expect(page.getByText("No posts yet.")).toBeVisible();
    return;
  }
  const first = posts[0];
  await page.locator(".post-card h2 a").first().click();
  await expect(page.locator("article h1").first()).toHaveText(first.title);
  await page.reload();
  await expect(page.locator("article .prose")).toBeVisible();
});
