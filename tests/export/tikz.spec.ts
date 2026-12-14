import { test, expect } from "@playwright/test";

for (const javaScriptEnabled of [true, false]) {
  test.describe("TikZ with JavaScript " + javaScriptEnabled, () => {
    test.use({ javaScriptEnabled });
    test("serves both labeled diagrams, KaTeX and highlighted Bash", async ({
      page,
      baseURL,
    }, testInfo) => {
      const unwanted: string[] = [];
      page.on("request", (request) => {
        const url = request.url();
        if (
          !url.startsWith(baseURL + "/") ||
          /\.wasm|mermaid\.min\.js/.test(url)
        )
          unwanted.push(url);
      });
      page.on("pageerror", (error) => unwanted.push(error.message));
      const response = await page.goto("/tikz/");
      expect(response?.status()).toBe(200);
      const html = await response!.text();
      expect(html).not.toContain("\\begin{tikz");
      await expect(page.locator(".katex-html")).toBeVisible();
      await expect(page.locator('pre[data-language="bash"]')).toBeVisible();
      const images = page.getByRole("img");
      await expect(images).toHaveCount(2);
      for (const [index, letters] of ["abc", "ABCD"].entries()) {
        const image = images.nth(index);
        await expect(image).toBeVisible();
        await expect(image).toHaveAttribute(
          "alt",
          index === 0 ? /Right triangle/ : /Commutative square/,
        );
        await expect(image).toHaveCSS("background-color", "rgb(255, 255, 255)");
        const url = await image.getAttribute("src");
        expect(url).toMatch(/^\/generated\/tikz-[a-f0-9]{64}\.svg$/);
        const svg = await page.request.get(url!);
        expect(svg.ok()).toBe(true);
        const xml = await svg.text();
        expect(xml).toContain("<path");
        expect(xml).toContain("data:font/ttf;base64,");
        expect(
          [...xml.matchAll(/<text[^>]*>(.*?)<\/text>/g)]
            .map((match) => match[1])
            .join(""),
        ).toBe(letters);
        const bounds = await image.boundingBox();
        expect(bounds!.width).toBeLessThanOrEqual(page.viewportSize()!.width);
        expect(bounds!.height).toBeGreaterThan(100);
      }
      expect(unwanted).toEqual([]);
      if (javaScriptEnabled)
        await page.screenshot({
          path: testInfo.outputPath("tikz.png"),
          fullPage: true,
        });
    });
  });
}
