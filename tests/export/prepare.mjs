import { chromium } from "@playwright/test";
import { mkdir, copyFile, writeFile } from "node:fs/promises";
import { diagram } from "./diagram.mjs";

const dir = "tests/export/public/generated";
const script = "node_modules/mermaid/dist/mermaid.min.js";
await mkdir(dir, { recursive: true });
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
