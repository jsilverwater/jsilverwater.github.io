import { test, expect } from "@playwright/test";
import { writeFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

test("capture real pages across layouts and themes", async ({ page }) => {
  test.setTimeout(180000);
  const folder = "playwright-report/search/";
  mkdirSync(folder, { recursive: true });
  const views = [
    ["홈", "/"],
    ["글 목록", "/posts/"],
    ["태그 목록", "/categories/"],
    ["태그 분류", "/categories/?tag=math"],
    ["수식과 TikZ", "/posts/square-symmetry/"],
    ["코드와 Mermaid", "/posts/binary-search/"],
    ["검색", "/about/"],
  ];
  const widths = [390, 768, 1440];
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    for (const [i, [name, path]] of views.entries()) {
      await page.goto(path);
      if (name === "태그 목록")
        await expect(page.locator(".tag-index a").first()).toBeVisible();
      if (name === "태그 분류")
        await expect(page.getByRole("article")).toHaveCount(2);
      if (name === "코드와 Mermaid")
        await expect(
          page.locator('img[src^="data:image/svg+xml"]'),
        ).toBeVisible({ timeout: 15000 });
      if (name === "수식과 TikZ") await page.locator("summary").click();
      if (name === "검색") {
        await page.getByRole("searchbox").fill("정사각형");
        await expect(page.locator(".post-result")).toHaveCount(2);
      }
      for (const width of widths) {
        await page.setViewportSize({
          width,
          height: width === 390 ? 844 : 900,
        });
        await page.evaluate(async () => {
          await document.fonts.ready;
          await Promise.all(
            Array.from(document.images)
              .filter((el) => !el.hidden)
              .map((el) => el.decode()),
          );
        });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          name,
        ).toBe(width);
        await page.screenshot({
          path: folder + `page-${i}-${colorScheme}-${width}.png`,
          fullPage: true,
          animations: "disabled",
        });
      }
    }
  }
  const html = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>블로그 화면 검토</title>
<style>*{box-sizing:border-box}body{margin:0;background:#dddeda;color:#171917;font:16px system-ui}header{position:sticky;top:0;display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:14px 3vw;background:#fff;border-bottom:1px solid #bbb}select{font:inherit;background:#f5f5f3;border:0;padding:8px}a{color:inherit;margin-left:auto}img{display:block;margin:24px auto;max-width:100%;box-shadow:0 8px 20px #0001}</style>
<header><b>화면 검토</b>
<select aria-label="페이지" id="scene">${views.map(([name], i) => '<option value="' + i + '">' + name + "</option>").join("")}</select>
<select aria-label="너비" id="size">${widths.map((width) => '<option value="' + width + '">' + width + "px</option>").join("")}</select>
<select aria-label="테마" id="theme"><option value="light">라이트</option><option value="dark">다크</option></select>
<a href="index.html">검색 방식과 정렬 비교 →</a></header><img alt="선택한 화면의 브라우저 캡처">
<script>
const selects=[...document.querySelectorAll("select")];
function draw(){const [i,width,theme]=selects.map(s=>s.value);document.querySelector("img").src="page-"+i+"-"+theme+"-"+width+".png";window.scrollTo(0,0)}
selects.forEach(s=>s.onchange=draw);draw();
</script></html>`;
  writeFileSync(folder + "gallery.html", html);
  await page.goto(pathToFileURL(resolve(folder + "gallery.html")).href);
  await page.locator("#scene").selectOption("5");
  await page.locator("#size").selectOption("768");
  await page.locator("#theme").selectOption("dark");
  await expect(page.locator("img")).toHaveAttribute(
    "src",
    "page-5-dark-768.png",
  );
  await page.locator("img").evaluate((el) => (el as HTMLImageElement).decode());
});
