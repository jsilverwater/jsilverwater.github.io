import { test, expect } from "@playwright/test";

test("unsupported content still exports the rest of the article", async ({
  page,
}) => {
  const response = await page.goto("/diagnostics/");
  expect(response?.status()).toBe(200);
  await expect(page.locator("kbd")).toHaveText("K");
  await expect(page.getByText("[[Example]]", { exact: true })).toBeVisible();
  await expect(page.getByText("Calculation:", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "End of article" }),
  ).toBeVisible();
});

for (const compiler of ["direct", "remote"]) {
  for (const mode of ["static", "live"]) {
    const path = `/${compiler}-${mode}/`;
    test(`${path} serves article HTML and hydrates the widget`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on("requestfailed", (r) =>
        errors.push(r.url() + " " + r.failure()?.errorText),
      );
      page.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      let scripts = 0;
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      page.on("request", (request) => {
        if (request.url().endsWith("/mermaid.min.js")) scripts++;
      });
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      const html = await response!.text();
      expect(html).toContain("군론 실험");
      expect(html).toContain('class="katex"');
      expect(errors).toEqual([]);
      await expect(page.getByRole("button", { name: "Count 0" })).toBeEnabled();
      await expect(page.locator(".katex-html")).toBeVisible();
      await expect(page.locator(".ec-line.ins .ln")).toHaveText("1");
      await expect(page.locator(".ec-line.del .ln")).toHaveText("2");
      await expect(page.locator("figcaption .title")).toHaveText("Example");
      await page.locator("summary").click();
      await expect(page.getByText("설명")).toBeVisible();
      await page.getByRole("button", { name: "Count 0" }).click();
      await expect(page.getByRole("button", { name: "Count 1" })).toBeVisible();

      const image = page.getByAltText("Input to Output");
      const dark = await page.evaluate(
        () => matchMedia("(prefers-color-scheme: dark)").matches,
      );
      await expect(image).toBeVisible();
      await image.evaluate((img) => (img as HTMLImageElement).decode());
      const before = await image.screenshot();
      const initial = await image.evaluate(
        (img) => (img as HTMLImageElement).currentSrc,
      );
      await page.emulateMedia({ colorScheme: dark ? "light" : "dark" });
      await expect
        .poll(async () =>
          image
            .evaluate((img) => {
              const el = img as HTMLImageElement;
              return el.complete && el.naturalWidth > 0 ? el.currentSrc : "";
            })
            .then((src) => src.length > 0 && src !== initial),
        )
        .toBe(true);
      expect((await image.screenshot()).equals(before)).toBe(false);
      if (mode === "static") {
        expect(initial).toContain(dark ? "dark.svg" : "default.svg");
      } else {
        expect(initial).toMatch(/^data:image\/svg/);
      }
      expect(scripts).toBe(mode === "static" ? 0 : 1);
      expect(errors).toEqual([]);
    });

    test.describe(`${path} with JavaScript disabled`, () => {
      test.use({ javaScriptEnabled: false });
      test("reads the exported page", async ({ page }) => {
        await page.goto(path);
        await expect(
          page.getByRole("heading", { name: "군론 실험" }),
        ).toBeVisible();
        await expect(page.locator(".katex-html")).toBeVisible();
        await expect(
          page.getByRole("button", { name: "Count 0" }),
        ).toBeDisabled();
        if (mode === "static")
          await expect(page.getByAltText("Input to Output")).toBeVisible();
        else
          await expect(
            page.getByText("graph LR", { exact: false }),
          ).toBeVisible();
      });
    });
  }
}
