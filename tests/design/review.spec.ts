import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { copyFileSync, mkdirSync } from "node:fs";
import katex from "katex";

const output = resolve("playwright-report/design");
// Only A and B need overrides. C is the built site.
const originalLayout = `
@media(min-width:761px){.frame{width:min(1120px,90%)}.hero-content{padding-block:4rem}.orbit{width:33%}.hero h1{font-size:clamp(2.4rem,5.25vw,4.4rem)}}
@media(max-width:760px){.hero-content{padding-block:2.5rem;gap:2rem}.orbit{width:min(65%,15rem)}.hero h1{font-size:clamp(2rem,8vw,3rem)}}
.reading{max-width:780px;padding-block:clamp(3rem,7vw,6rem)}
.reading p{font-size:18px;line-height:1.9;margin-block:1.5rem}
.byline{margin-bottom:3rem}
.collection{padding-top:2.5rem}`;
const systemFonts =
  "body{font-family:system-ui,sans-serif} pre,code{font-family:ui-monospace,monospace}";

const pages = {
  home: "/",
  posts: "/posts/",
  ko: "/posts/square-symmetry/",
  en: "/posts/binary-search/",
};
test.beforeAll(() => {
  mkdirSync(output, { recursive: true });
  copyFileSync("tests/design/index.html", resolve(output, "index.html"));
});

for (const colorScheme of ["light", "dark"] as const) {
  for (const width of [390, 768, 1440]) {
    for (const [screen, path] of Object.entries(pages)) {
      test(`${screen} ${width} ${colorScheme}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 });
        await page.emulateMedia({ colorScheme });
        await page.goto(path);
        if (screen === "ko") {
          await page.route("**/review/math/**", (route) => {
            const name = new URL(route.request().url()).pathname.split(
              "/review/math/",
            )[1];
            return route.fulfill({
              path: resolve("node_modules/katex/dist", name),
            });
          });
          await page.addStyleTag({ url: "/review/math/katex.min.css" });
          await page.locator(".reading article").evaluate(
            (el, formula) => {
              el.querySelector("h1")!.textContent =
                "정사각형의 대칭으로 이해하는 군의 연산과 합성 순서의 중요성";
              el.querySelector("p")!.insertAdjacentHTML(
                "afterend",
                formula +
                  '<pre style="padding:1rem;background:var(--line);border-radius:8px;font-size:14px;overflow:auto"><code>const rotate = ([x, y]) =&gt; [y, -x];</code></pre>',
              );
            },
            katex.renderToString("S \\circ R \\ne R \\circ S", {
              displayMode: true,
            }),
          );
        }
        for (const variant of ["A", "B", "C"]) {
          const style =
            variant === "C"
              ? null
              : await page.addStyleTag({
                  content:
                    originalLayout + (variant === "A" ? systemFonts : ""),
                });
          if (variant === "C") {
            const loaded = await page.evaluate(async () =>
              Promise.all(
                ["Geist", "Pretendard", "JetBrains Mono"].map(
                  async (name) =>
                    (await document.fonts.load('16px "' + name + '"')).length,
                ),
              ),
            );
            expect(loaded).toEqual([1, 1, 1]);
          }
          await page.evaluate(() => document.fonts.ready);
          await expect(page.locator("header")).toBeVisible();
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth),
          ).toBe(width);
          await page.screenshot({
            path: resolve(
              output,
              `${variant}-${screen}-${width}-${colorScheme}.png`,
            ),
            fullPage: true,
          });
          await style?.evaluate((el) => {
            el.parentNode?.removeChild(el);
          });
        }
        await page.keyboard.press("Tab");
        await expect(page.locator("header :focus-visible")).toHaveCSS(
          "outline-style",
          "solid",
        );
      });
    }
  }
}
