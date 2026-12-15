import { test, expect } from "@playwright/test";
test("typing, marking, arrow keys and navigation work on all layouts", async ({
  page,
}, info) => {
  await page.goto("/");
  const input = page.getByRole("searchbox");
  const results = page.getByRole("region", { name: "Search results" });
  await input.fill("정사각형");
  await expect(results.locator(".post-result")).toHaveCount(2);
  await expect(results.locator("strong mark").first()).toHaveText("정사각형");
  await page.screenshot({
    path: "test-results/search-" + info.project.name + ".png",
  });
  await input.fill("midpoint");
  await expect(results.locator(".post-result")).toHaveCount(1);
  await expect(results.locator(".snippet mark").first()).toHaveText(
    /midpoint/i,
  );
  await expect(results).not.toContainText("A single invariant");
  await input.press("ArrowDown");
  await expect(results.getByRole("link")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(input).toBeFocused();
  await expect(results).toBeHidden();
  await input.fill("GroupTheory");
  await expect(results.locator(".post-result")).toHaveCount(1);
  await input.press("Enter");
  await page.waitForURL("/posts/square-symmetry/");
  await input.fill("#math");
  await expect(results.getByRole("link").first()).toContainText("#math");
  await input.press("Enter");
  await page.waitForURL(/categories\/\?tag=math$/);
  await expect(page.getByRole("article")).toHaveCount(2);
  await input.fill("#math/analysis");
  await results.getByRole("link").first().click();
  await expect(page.getByRole("article")).toHaveCount(1);
  await page.goto("/about/");
  await input.fill("handshakes");
  await expect(results.getByRole("link")).toHaveCount(1);
  await page.locator("main").click();
  await expect(results).toBeHidden();
});

test("rapid typing, literal special characters and missing results", async ({
  page,
}) => {
  await page.goto("/posts/");
  const input = page.getByRole("searchbox");
  await input.fill("binary");
  await input.fill("반사");
  await expect(page.locator(".post-result")).toHaveCount(1);
  await expect(page.locator(".post-result")).toContainText("정사각형");
  await input.fill("<img src=x>");
  await expect(page.getByText("No results found.")).toBeVisible();
  await expect(page.locator(".search-results img")).toHaveCount(0);
  await input.fill(" ");
  await expect(page.locator(".search-results")).toHaveCount(0);
  await input.fill("Counting");
  await expect(page.locator(".post-result strong mark")).toHaveText("Counting");
  await expect(page.locator(".snippet")).toHaveText(/^At a gathering/);
});

test("newest substring match wins even with legacy comparison parameters", async ({
  page,
}) => {
  const posts = [
    {
      title: "Midpoint",
      date: "2025-01-01",
      slug: "older",
      body: "Introduction",
      tags: [],
    },
    {
      title: "Notes",
      date: "2025-03-01",
      slug: "newer",
      body: "midpoint",
      tags: [],
    },
    {
      title: "Examples",
      date: "2025-03-01",
      slug: "another",
      body: "Examples",
      tags: ["Midpoint"],
    },
  ];
  await page.route("**/search-index.json", (route) =>
    route.fulfill({ json: posts }),
  );
  for (const path of ["/", "/?engine=pagefind&rank=relevance"]) {
    await page.goto(path);
    await page.getByRole("searchbox").fill("point");
    await expect(page.locator(".post-result strong")).toHaveText([
      "Examples",
      "Notes",
      "Midpoint",
    ]);
  }
});
