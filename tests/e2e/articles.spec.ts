import { expect, test } from "@playwright/test";

test("Markdown renders math and a local TikZ image without Mermaid", async ({
  page,
}) => {
  const scripts: string[] = [];
  page.on("request", (request) => scripts.push(request.url()));
  await page.goto("/posts/square-symmetry/");
  await expect(page.locator(".katex-display")).toBeVisible();
  await page.locator("summary").click();
  await expect(page.locator("details .katex").first()).toBeVisible();
  const image = page.locator('.prose img[src*="tikz-"]');
  await expect(image).toBeVisible();
  expect(
    await image.evaluate((el) => (el as HTMLImageElement).naturalWidth),
  ).toBeGreaterThan(0);
  expect(scripts.some((url) => url.includes("mermaid.min.js"))).toBe(false);
  await page.goto("/posts/infinite-series/");
  await expect(page.locator(".prose img")).toHaveAttribute(
    "src",
    "/images/series.svg",
  );
});

test("MDX code and Mermaid follow explicit themes and browser preference", async ({
  page,
}, info) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/posts/binary-search/");
  const image = page.locator('img[src^="data:image/svg+xml"]');
  await expect(image).toBeVisible({ timeout: 15000 });
  const source = page.locator("pre.diagram-source");
  await expect(source).toBeHidden();
  await expect(source).toContainText("Gap greater than one?");
  await expect(source.locator("svg")).toHaveCount(0);
  const bg = () =>
    page
      .locator(".expressive-code pre")
      .first()
      .evaluate((el) => getComputedStyle(el).backgroundColor);
  const dark = await bg();
  const data = await image.getAttribute("src");
  await expect(page.locator(".ec-line.mark")).toHaveCount(2);
  await expect(page.locator(".ln")).toHaveCount(9);
  await expect(page.locator(".expressive-code .title")).toHaveText(
    "firstTrue.ts",
  );
  const button = page.getByRole("button", { name: /Color theme/ });
  await button.click();
  await expect.poll(bg).not.toBe(dark);
  await expect.poll(() => image.getAttribute("src")).not.toBe(data);
  await expect
    .poll(() => image.evaluate((el) => (el as HTMLImageElement).naturalWidth))
    .toBeGreaterThan(0);
  await page.screenshot({
    path: "test-results/article-" + info.project.name + ".png",
    fullPage: true,
  });
  await button.click();
  await expect.poll(bg).toBe(dark);
  await button.click();
  await page.emulateMedia({ colorScheme: "light" });
  await expect.poll(bg).not.toBe(dark);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  );
  await page.goto("/posts/handshakes/");
  const answer = page.locator(".prose details").last();
  await answer.locator("summary").click();
  await expect(answer).toHaveAttribute("open", "");
});

test("static article keeps source and math without JavaScript", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/posts/binary-search/");
    await expect(page.locator("pre.diagram-source")).toContainText(
      "Gap greater than one",
    );
    await expect(page.locator(".katex")).toHaveCount(2);
    for (const formula of await page.locator(".katex").all())
      await expect(formula).toBeVisible();
  } finally {
    await page.close();
  }
});
