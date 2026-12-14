import { expect, test } from "@playwright/test";

test("the static home page loads and survives a refresh", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (!response.ok()) errors.push(response.url());
  });
  await page.goto("/");
  const heading = page.getByRole("heading", {
    level: 1,
    name: "Mathematics & Computer Science",
  });
  await expect(heading).toBeVisible();
  await page.reload();
  await expect(heading).toBeVisible();
  await expect(page.locator("main .hero")).toHaveCSS("display", "flex");
  const dark = await page.evaluate(
    () => matchMedia("(prefers-color-scheme: dark)").matches,
  );
  await expect(page.locator("body")).toHaveCSS(
    "background-color",
    dark ? "rgb(23, 23, 23)" : "rgb(250, 250, 249)",
  );
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  expect(errors).toEqual([]);
});
