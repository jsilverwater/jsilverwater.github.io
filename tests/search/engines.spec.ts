import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";

test("check latest-first literal results for Korean and English queries", async ({
  page,
}) => {
  const rows = [];
  test.setTimeout(90000);
  await page.setViewportSize({ width: 540, height: 720 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  for (const query of [
    "binary",
    "midpoint",
    "정사각형",
    "정사각형의",
    "반사",
    "회전",
    "꼭짓점",
    "GroupTheory",
    "#math",
    "math/analysis",
    "first true",
    "사각형",
    "point",
    "shook",
    "shake",
    "정사각",
    "회전을",
    "log",
    "lamp",
    "lamps",
    "<script>",
  ]) {
    const status = page.locator(".search-results [role=status]");
    await page.getByRole("searchbox").fill(query);
    await expect(status).toHaveText(/^(No results|\d+ (results?|tags?))/);
    const links = await page
      .locator(".search-results a")
      .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
    if (query === "binary") expect(links).toContain("/posts/binary-search/");
    if (query === "#math") expect(links[0]).toBe("/categories/?tag=math");
    if (query === "사각형")
      expect(links).toEqual([
        "/posts/square-symmetry/",
        "/posts/infinite-series/",
      ]);
    if (query === "point") expect(links).toEqual(["/posts/binary-search/"]);
    rows.push({ query, links });
  }

  mkdirSync("playwright-report/search", { recursive: true });
  writeFileSync(
    "playwright-report/search/results.json",
    JSON.stringify(rows, null, 2),
  );
  const dir = "playwright-report/search/";
  let html = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>검색 결과표</title>
<style>body{margin:4vw auto;padding:0 4vw;max-width:900px;color:#181920;font:16px/1.65 system-ui}td,th{padding:8px;text-align:left;border-bottom:1px solid #ccc;overflow-wrap:anywhere}table{width:100%;border-collapse:collapse}</style>
<a href="gallery.html">화면 검토</a><h1>문자열 검색 결과</h1><p>최신 글부터 표시하고 날짜가 같으면 slug 순으로 정렬합니다. #으로 시작하는 입력은 태그를 찾습니다.</p><table><tr><th>입력</th><th>결과 순서</th></tr>`;
  for (const row of rows) {
    const matches =
      row.links
        .map((link) => decodeURIComponent(link!.split("/")[2]))
        .join(" → ") || "—";
    html +=
      "<tr>" +
      [row.query, matches]
        .map(
          (v) =>
            "<td>" +
            v.replaceAll("&", "&amp;").replaceAll("<", "&lt;") +
            "</td>",
        )
        .join("") +
      "</tr>";
  }
  writeFileSync(dir + "index.html", html + "</table></html>");
  await page.goto(pathToFileURL(resolve(dir + "index.html")).href);
  await expect(page.locator("td:first-child")).toHaveText(
    rows.map((row) => row.query),
  );
  expect(errors).toEqual([]);
});
