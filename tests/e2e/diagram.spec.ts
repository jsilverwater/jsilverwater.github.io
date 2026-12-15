import { expect, test } from "@playwright/test";
import { renderFixture } from "../content/render";

declare global {
  interface Window {
    mermaid: typeof import("mermaid").default;
  }
}

for (const format of ["md", "mdx"] as const) {
  test(`${format} separates notes, formulas and Mermaid from highlighted code`, async ({
    page,
  }) => {
    const html = await renderFixture(
      format,
      [
        "> [!note]",
        "> 정의",
        "",
        "$x^2$",
        "",
        "```mermaid",
        "graph LR",
        "A --> B",
        "```",
      ].join("\n"),
    );
    await page.setContent(`<!doctype html><body>${html}</body>`);
    await expect(page.locator('aside[data-callout="note"]')).toHaveText("정의");
    await page.addStyleTag({ path: "node_modules/katex/dist/katex.min.css" });
    await expect(page.locator(".katex-html")).toBeVisible();
    await expect(page.locator(".expressive-code")).toHaveCount(0);
    await page.addScriptTag({
      path: "node_modules/mermaid/dist/mermaid.min.js",
    });
    await page.evaluate(async () => {
      const { mermaid } = window;
      mermaid.initialize({
        startOnLoad: false,
        theme: matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "default",
      });
      await mermaid.run({ querySelector: ".diagram-source" });
    });
    await expect(page.locator(".diagram-source svg")).toBeVisible();
    await expect(page.locator(".diagram-source svg .node")).toHaveCount(2);
  });
}
