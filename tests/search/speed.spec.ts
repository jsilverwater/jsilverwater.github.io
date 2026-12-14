import { test, expect } from "@playwright/test";
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import type { SearchDocument } from "../../src/lib/search/query";

test("measure literal search from input to laid-out results", async ({
  page,
}) => {
  test.setTimeout(120000);
  const samples: SearchDocument[] = JSON.parse(
    readFileSync("out/search-index.json", "utf8"),
  );
  const rows = [];
  for (const count of [100, 500, 1000]) {
    const docs = Array.from({ length: count }, (_, i) => {
      const sample = samples[i % samples.length];
      const body = (sample.body + " ")
        .repeat(Math.ceil(3000 / (sample.body.length + 1)))
        .slice(0, 3000);
      return {
        ...sample,
        slug: "example-" + i,
        title: sample.title + " " + i,
        body:
          body.slice(0, 1500) +
          (i % 100 === 0 ? " 희소검색 " : " ") +
          (i % 10 === 0 ? " 일반검색 " : " ") +
          " 공통검색 " +
          body.slice(1500),
      };
    });
    const json = JSON.stringify(docs);
    let requests = 0;
    await page.route("**/search-index.json", (route) => {
      requests++;
      return route.fulfill({ contentType: "application/json", body: json });
    });
    await page.goto("/about/");
    await page.evaluate(() => document.fonts.ready.then(() => true));
    await page.getByRole("searchbox").focus();
    const measure = async (query: string, expected: number) => {
      const elapsed = await page.evaluate(
        ({ query, expected }) =>
          new Promise<number>((done, reject) => {
            const input = document.querySelector<HTMLInputElement>(
              'input[type="search"]',
            )!;
            const start = performance.now();
            const timer = setTimeout(
              () =>
                reject(
                  Error(
                    query +
                      " expected " +
                      expected +
                      " actual " +
                      document.querySelectorAll(".post-result").length +
                      " " +
                      document
                        .querySelector(".search")
                        ?.textContent?.slice(0, 160),
                  ),
                ),
              5000,
            );
            const observer = new MutationObserver(() => {
              const hits = document.querySelectorAll(".post-result");
              if (
                hits.length !== expected ||
                !hits[0].textContent?.includes(query)
              )
                return;
              clearTimeout(timer);
              observer.disconnect();
              hits[hits.length - 1].getBoundingClientRect();
              done(performance.now() - start);
            });
            observer.observe(document.querySelector(".search")!, {
              subtree: true,
              childList: true,
              characterData: true,
            });
            Object.getOwnPropertyDescriptor(
              HTMLInputElement.prototype,
              "value",
            )!.set!.call(input, query);
            input.dispatchEvent(new Event("input", { bubbles: true }));
          }),
        { query, expected },
      );
      return Math.round(elapsed);
    };
    const first = await measure("희소검색", count / 100);
    const typical = [],
      rare = [],
      common = [];
    for (let n = 0; n < 5; n++) {
      typical.push(await measure("일반검색", count / 10));
      rare.push(await measure("희소검색", count / 100));
      common.push(await measure("공통검색", count));
    }
    expect(requests).toBe(1);
    const row = {
      count,
      bytes: Buffer.byteLength(json),
      first,
      rare,
      typical,
      common,
    };
    console.log(JSON.stringify(row));
    rows.push(row);
    await page.unroute("**/search-index.json");
  }
  mkdirSync("playwright-report/search", { recursive: true });
  writeFileSync(
    "playwright-report/search/speed.json",
    JSON.stringify(rows, null, 2),
  );
});
