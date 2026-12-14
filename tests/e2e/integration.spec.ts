import { test, expect } from "@playwright/test";

test("static pages keep the header, search and content within the viewport", async ({
  page,
}, info) => {
  test.setTimeout(75000);
  const errors: string[] = [];
  const external = new Set<string>();
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (res) => {
    if (res.status() >= 400) errors.push(res.status() + " " + res.url());
    if (
      !res.url().startsWith("http://127.0.0.1:4173/") &&
      res.url().startsWith("http")
    )
      external.add(res.url());
  });
  const width = info.project.name === "mobile" ? 320 : 768;
  await page.setViewportSize({ width, height: 850 });
  for (const path of [
    "/",
    "/posts/",
    "/categories/?tag=math",
    "/about/",
    "/posts/square-symmetry/",
    "/posts/infinite-series/",
    "/posts/binary-search/",
    "/posts/handshakes/",
  ]) {
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const input = page.getByRole("searchbox");
    await expect(input).toBeVisible();
    await input.fill("정사각형");
    await expect(page.locator(".post-result")).toHaveCount(2);
    await expect(page.locator(".post-result").first()).toBeInViewport();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      path,
    ).toBe(width);
    const box = await page.locator(".search-results").boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    await input.press("Escape");
    await expect(page.locator(".search-results")).toBeHidden();
  }
  expect(errors).toEqual([]);
  expect([...external]).toEqual([]);
});
test("composition delays results and the index can recover after a failed request", async ({
  page,
}) => {
  let requests = 0;
  await page.route("**/search-index.json", (route) => {
    requests++;
    return requests === 1
      ? route.fulfill({ status: 503, body: "" })
      : route.continue();
  });
  await page.goto("/");
  const input = page.getByRole("searchbox");
  await input.focus();
  await input.dispatchEvent("compositionstart");
  await input.fill("정사각");
  await expect(page.locator(".search-results")).toBeHidden();
  await input.dispatchEvent("compositionend");
  await expect(page.getByText("Search unavailable.")).toBeVisible();
  await input.fill("정사각형");
  await expect(page.locator(".post-result")).toHaveCount(2);
  await input.fill("midpoint");
  await expect(page.locator(".post-result")).toHaveCount(1);
  expect(requests).toBe(2);
});
