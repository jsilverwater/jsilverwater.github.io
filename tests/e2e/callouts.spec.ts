import { test, expect } from "@playwright/test";
import { renderFixture } from "../content/render";

const article = [
  "> [!FAQ]- **Proof**",
  "> First step",
  ">",
  "> > [!tip]+",
  "> > Use induction.",
  "",
  "> [!warning] Title only",
  "",
  "> An ordinary quote.",
].join("\n");

for (const format of ["md", "mdx"] as const) {
  test(`${format} nested callouts retain their own expanded state`, async ({
    page,
  }) => {
    const html = await renderFixture(format, article);
    await page.setContent(`<!doctype html><body>${html}</body>`);
    const faq = page.locator('details[data-callout="faq"]');
    const summary = faq.locator(":scope > summary");
    await expect(summary.locator("strong")).toHaveText("Proof");
    await expect(page.getByText("First step")).toBeHidden();
    await summary.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByText("First step")).toBeVisible();
    const tip = faq.locator("details");
    await expect(tip.locator("summary")).toHaveText("tip");
    await expect(page.getByText("Use induction.")).toBeVisible();
    await tip.locator("summary").click();
    await expect(page.getByText("Use induction.")).toBeHidden();
    await expect(page.getByText("First step")).toBeVisible();
    await expect(
      page.locator('aside[data-callout="warning"] header'),
    ).toHaveText("Title only");
    await expect(page.locator("blockquote")).toHaveText("An ordinary quote.");
  });
}
