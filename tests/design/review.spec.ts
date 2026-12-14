import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { copyFileSync, mkdirSync } from "node:fs";
import katex from "katex";

const output = resolve("playwright-report/design");
const fonts = {
  Geist: "@fontsource-variable/geist/files/geist-latin-wght-normal.woff2",
  Pretendard: "pretendard/dist/web/variable/woff2/PretendardVariable.woff2",
  JetBrains:
    "@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
};
const fontCSS =
  Object.keys(fonts)
    .map(
      (name) =>
        `@font-face{font-family:${name};font-weight:100 900;src:url('/review/${name}.woff2') format('woff2')}`,
    )
    .join("\n") +
  "body{font-family: Geist,Pretendard,system-ui,sans-serif} pre code{font-family:JetBrains,monospace}";
const compact = `
@media(min-width:761px){.frame{width:min(1180px,90%)}.hero{padding-block:2.5rem}.orbit{width:28%}}
@media(max-width:760px){.hero{padding-block:1.75rem;gap:1rem}.orbit{width:min(50%,12rem)}}
.reading{max-width:760px;padding-block:2.5rem}
.reading p{font-size:17px;line-height:1.8;margin-block:1.2rem}
.byline{margin-bottom:2rem}
.hero h1{font-size:clamp(2rem,5vw,4rem)}
.collection{padding-top:1.75rem}`;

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
        for (const [name, file] of Object.entries(fonts)) {
          await page.route("**/review/" + name + ".woff2", (route) =>
            route.fulfill({
              path: resolve("node_modules/.design-review/node_modules", file),
              contentType: "font/woff2",
            }),
          );
        }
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
          if (variant === "B") {
            await page.addStyleTag({ content: fontCSS });
            const loaded = await page.evaluate(async () =>
              Promise.all(
                ["Geist", "Pretendard", "JetBrains"].map(
                  async (name) =>
                    (await document.fonts.load("16px " + name)).length,
                ),
              ),
            );
            expect(loaded).toEqual([1, 1, 1]);
          }
          if (variant === "C") await page.addStyleTag({ content: compact });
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
