import { test, expect } from "@playwright/test";
import { codeFixture, samples } from "../content/code";
import { renderFixture } from "../content/render";

for (const format of ["md", "mdx"] as const) {
  test(`${format} shows the requested Bash annotations`, async ({ page }) => {
    const html = await renderFixture(format, codeFixture);
    await page.setContent(`<!doctype html><body>${html}</body>`);
    const frames = page.locator("figure.is-terminal");
    await expect(frames).toHaveCount(samples.length);
    for (const [i, sample] of samples.entries()) {
      const frame = frames.nth(i);
      const title = frame.locator(".title");
      if (sample.title) {
        await expect(title).toBeVisible();
        await expect(title).toHaveText(sample.title);
      } else await expect(title).toBeEmpty();
      const numbers = frame.locator(".ln");
      if (sample.numbers) {
        await expect(numbers.first()).toBeVisible();
        await expect(numbers).toHaveText(
          sample.lines.map((_, index) => String(index + 1)),
        );
      } else await expect(numbers).toHaveCount(0);
      const lines = frame.locator(".ec-line");
      const texts = await frame.locator(".ec-line .code").allTextContents();
      // Expressive Code trims the trailing blank line in the original Bash sample.
      expect(texts, sample.meta).toEqual(
        sample.lines.at(-1) === "" ? sample.lines.slice(0, -1) : sample.lines,
      );
      const colors = await lines.evaluateAll((rows) =>
        rows.map((row) => getComputedStyle(row).backgroundColor),
      );
      const { highlighted, inserted = [], deleted = [] } = sample;
      const groups = [highlighted, inserted, deleted];
      const normal = colors.find(
        (_, index) => !groups.some((group) => group.includes(index + 1)),
      );
      expect(normal, sample.meta).toBeDefined();
      const selectedColors = new Set([normal]);
      for (const group of groups) {
        if (!group.length) continue;
        const background = colors[group[0] - 1];
        expect(selectedColors.has(background), sample.meta).toBe(false);
        selectedColors.add(background);
        expect(
          colors.flatMap((color, index) =>
            color === background ? [index + 1] : [],
          ),
          sample.meta,
        ).toEqual(group);
      }
      expect(new Set(colors), sample.meta).toEqual(selectedColors);
      for (const [kind, group] of Object.entries({
        ins: inserted,
        del: deleted,
      })) {
        if (!group.length) continue;
        const color = colors[group[0] - 1];
        const [red, green] = color.match(/[\d.]+/g)!.map(Number);
        expect(
          kind === "ins" ? green - red : red - green,
          color,
        ).toBeGreaterThan(0);
      }
    }
    const tokenColors = await frames
      .first()
      .locator(".code span")
      .evaluateAll((tokens) =>
        tokens.map((token) => getComputedStyle(token).color),
      );
    expect(new Set(tokenColors).size).toBeGreaterThan(1);
  });
}
