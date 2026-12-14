import { test, expect } from "@playwright/test";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { mkdirSync, writeFileSync } from "node:fs";

test("compare both engines with identical Korean and English queries", async ({
  page,
}) => {
  const rows = [];
  test.setTimeout(90000);
  await page.setViewportSize({ width: 540, height: 720 });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const engine of ["literal", "pagefind"]) {
    await page.goto("/?engine=" + engine);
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
      rows.push({ engine, query, links });
    }
  }

  mkdirSync("playwright-report/search", { recursive: true });
  writeFileSync(
    "playwright-report/search/results.json",
    JSON.stringify(rows, null, 2),
  );
  const dir = "playwright-report/search/";
  const choices = [
    [
      "검색 방식",
      "point",
      "문자열",
      "engine=literal",
      "Pagefind",
      "engine=pagefind",
    ],
    ["정렬", "1", "관련도", "", "최신순", "rank=latest"],
    [
      "제목만 일치",
      "Counting",
      "첫 문단 일부",
      "",
      "제목과 날짜만",
      "excerpt=hide",
    ],
    ["강조", "정사각형", "강조 켜기", "", "강조 끄기", "mark=off"],
    ["태그 선택 전", "", "모든 글", "", "태그 목록", "view=index"],
  ];
  let html = `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>검색과 분류 비교</title>
<style>body{margin:4vw auto;padding:0 4vw;max-width:1100px;background:#f5f5f3;color:#181920;font:16px/1.65 system-ui}section{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:20px}img{display:block;width:100%;border:1px solid #ddd;margin-top:10px}h2{margin-top:3rem}td,th{padding:8px;text-align:left;border-bottom:1px solid #ccc;overflow-wrap:anywhere}table{table-layout:fixed;width:100%;border-collapse:collapse}tr.diff{background:#ffeaaf}a{color:inherit;margin-right:1em}</style>
<h1>검색과 분류 비교</h1><p>합성 글 4편 · 왼쪽이 현재 기본값입니다. 좁은 화면에서는 위에 표시됩니다.</p>`;
  html +=
    choices.map(([title], i) => `<a href="#v${i}">${title}</a>`).join("") +
    '<a href="#data">검색 결과표</a>';
  for (const [i, [title, q, a, left, b, right]] of choices.entries()) {
    html += `<h2 id="v${i}">${title} ${q ? " · " + q : ""}</h2><section>`;
    for (const [j, params] of [left, right].entries()) {
      await page.goto((q ? "/" : "/categories/") + "?" + params);
      if (q) {
        await page.getByRole("searchbox").fill(q);
        await expect(page.locator(".search-results [role=status]")).toHaveText(
          /^(No results|\d+ result)/,
        );
      } else
        await expect(
          page.locator('main a[href*="tag="]').first(),
        ).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => true));
      const name = i + "-" + j + ".png";
      await page.screenshot({ path: dir + name, animations: "disabled" });
      html += `<div><b>${j ? b : a}</b><img src="${name}" alt="${title} ${j ? b : a}"></div>`;
    }
    html += "</section>";
  }
  html +=
    '<h2 id="data">검색 결과표</h2><p>결과나 순서가 다른 행은 노란색입니다. #math는 공통 태그 처리기를 사용합니다.</p><table><tr><th>입력</th><th>문자열</th><th>Pagefind</th></tr>';
  for (const row of rows.filter((r) => r.engine === "literal")) {
    const other = rows.find(
      (r) => r.engine === "pagefind" && r.query === row.query,
    )!;
    const show = (links: typeof row.links) =>
      links.map((l) => decodeURIComponent(l!.split("/")[2])).join(" → ") || "—";
    const a = show(row.links),
      b = show(other.links);
    html +=
      '<tr class="' +
      (a === b ? "" : "diff") +
      '">' +
      [row.query, a, b]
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
  expect(
    await page
      .locator("img")
      .evaluateAll(
        (images) =>
          images.filter((img) => !(img as HTMLImageElement).naturalWidth)
            .length,
      ),
  ).toBe(0);
  expect(errors).toEqual([]);
});
