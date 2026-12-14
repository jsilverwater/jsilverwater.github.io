import { test, expect } from "@playwright/test";
import { posts } from "../content/prototype";

test("recent cards, full list and responsive layout", async ({
  page,
}, info) => {
  await page.goto("/");
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(3);
  await expect(page.getByRole("heading", { name: "Projects" })).toHaveCount(0);
  await expect(cards.locator("h2")).toHaveText(
    posts.slice(0, 3).map((p) => p.title),
  );
  await page.getByRole("link", { name: "All posts" }).click();
  await expect(cards).toHaveCount(4);
  await expect(cards.locator("time")).toHaveText([
    "Dec 12, 2026",
    "Dec 8, 2026",
    "Dec 3, 2026",
    "Nov 28, 2026",
  ]);
  await expect(cards.last().locator(".thumbnail")).toHaveCSS(
    "background-image",
    "none",
  );
  await page.screenshot({
    path: "test-results/posts-" + info.project.name + ".png",
    fullPage: true,
  });
  for (const [width, columns] of [
    [320, 1],
    [768, 2],
    [1200, 3],
  ]) {
    await page.setViewportSize({ width, height: 900 });
    const boxes = await cards
      .locator(".thumbnail")
      .evaluateAll((els) => els.map((el) => el.getBoundingClientRect()));
    expect(boxes.filter((b) => b.y === boxes[0].y)).toHaveLength(columns);
    expect(boxes[3].height).toBeGreaterThan(0);
    expect(boxes[3].height).toBeCloseTo(boxes[0].height, 1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  }
});

test("static posts open directly and adjacent links follow chronology", async ({
  page,
}, info) => {
  await page.goto("/posts/");
  await page.getByRole("link", { name: posts[0].title }).click();
  for (const [i, post] of posts.entries()) {
    await expect(page).toHaveURL("/posts/" + post.slug + "/");
    await page.reload();
    await expect(page.getByRole("article")).toHaveAttribute("lang", post.lang);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      post.title,
    );
    for (const paragraph of post.paragraphs)
      await expect(page.locator(".prose")).toContainText(paragraph);
    const previous = page.getByRole("link", { name: /Previous/ });
    const next = page.getByRole("link", { name: /Next →/ });
    if (i === 0) await expect(next).toHaveCount(0);
    else
      await expect(next).toHaveAttribute(
        "href",
        "/posts/" + posts[i - 1].slug + "/",
      );
    if (i === 1)
      await page.screenshot({
        path: "test-results/detail-" + info.project.name + ".png",
        fullPage: true,
      });
    if (i === posts.length - 1) await expect(previous).toHaveCount(0);
    else await previous.click();
  }
  await page.getByRole("link", { name: /Next →/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    posts[2].title,
  );
});
