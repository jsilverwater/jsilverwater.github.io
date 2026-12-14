import { expect, test } from "@playwright/test";

test("tags open filtered categories; history and refresh restore selection", async ({
  page,
}, info) => {
  await page.goto("/");
  await page.getByRole("link", { name: "#Algebra", exact: true }).click();
  await expect(page).toHaveURL(/categories\/\?tag=Algebra$/);
  const cards = page.getByRole("article");
  await expect(cards).toHaveCount(1);
  await page.reload();
  await expect(page.getByRole("status")).toContainText("#Algebra");
  const tags = page.getByRole("navigation", { name: "Categories" });
  await tags.getByText("#Algorithms").click();
  await expect(cards).toContainText("Binary search");
  await page.goBack();
  await expect(cards).toContainText("정사각형");
  await page.goto("/categories/?tag=math");
  await expect(cards).toHaveCount(2);
  await expect(tags.getByRole("link", { name: /^#math /i })).toHaveCount(0);
  await page.screenshot({
    path: "test-results/categories-" + info.project.name + ".png",
    fullPage: true,
  });
  await page.goto("/categories/?tag=math%2FALgebra");
  await expect(cards).toHaveCount(1);
  await page.goto("/categories/?tag=Unknown");
  await expect(page.getByText("No posts found for this tag.")).toBeVisible();
  await page.goto("/categories/");
  await expect(tags.getByText("#Algorithms")).toBeVisible();
  await expect(tags.getByText("All posts")).toHaveCount(0);
  await expect(cards).toHaveCount(0);
  await tags.getByText("#Algorithms").click();
  await expect(cards).toHaveCount(1);
  await page.goBack();
  await expect(cards).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()?.width,
  );
});
