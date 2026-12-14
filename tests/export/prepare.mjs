import { chromium } from "@playwright/test";
import { mkdir, copyFile, writeFile } from "node:fs/promises";
import { diagram } from "./diagram.mjs";
import { unified } from "unified";
import parse from "remark-parse";
import gfm from "remark-gfm";
import math from "remark-math";
import { replaceTikz } from "../../src/lib/markdown/tikz.ts";
import { writeTikzImages } from "../../src/lib/markdown/tikz-svg.mjs";
import { article } from "./tikz-fixture.mjs";

const dir = "tests/export/public/generated";
const script = "node_modules/mermaid/dist/mermaid.min.js";
await mkdir(dir, { recursive: true });
const diagrams = new Map();
const tree = unified().use(parse).use(gfm).use(math).parse(article);
replaceTikz(tree, (name, code) => diagrams.set(name, code));
await writeTikzImages(diagrams, dir);
await copyFile(script, dir + "/mermaid.min.js");
const browser = await chromium.launch();
try {
  for (const theme of ["default", "dark"]) {
    const page = await browser.newPage();
    await page.addScriptTag({ path: script });
    const svg = await page.evaluate(
      async ({ theme, diagram }) => {
        window.mermaid.initialize({
          theme,
          startOnLoad: false,
          flowchart: { htmlLabels: false },
        });
        return (await window.mermaid.render("flow", diagram)).svg;
      },
      { theme, diagram },
    );
    await writeFile(dir + "/" + theme + ".svg", svg);
    await page.close();
  }
} finally {
  await browser.close();
}
