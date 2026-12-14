import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import tikzjax from "node-tikzjax";

// SVG images cannot rely on fonts loaded by the surrounding HTML document.
async function embedFonts(svg) {
  const names = new Set(
    Array.from(
      svg.matchAll(/font-family="([a-zA-Z0-9]+)"/g),
      (match) => match[1],
    ),
  );
  if (!names.size) return svg;
  const rules = [];
  for (const name of names) {
    const font = await readFile(
      `node_modules/node-tikzjax/css/bakoma/ttf/${name}.ttf`,
      "base64",
    );
    rules.push(
      `@font-face{font-family:${name};src:url(data:font/ttf;base64,${font}) format("truetype")}`,
    );
  }
  return svg.replace(
    /<svg[^>]*>/,
    (start) => start + "<style>" + rules.join("") + "</style>",
  );
}

export async function writeTikzImages(diagrams, directory) {
  // The TeX runtime shares mutable state. Compile unique inputs sequentially.
  for (const [name, code] of diagrams) {
    const document = "\\begin{document}\n" + code + "\n\\end{document}";
    const svg = await tikzjax.default(document, {
      texPackages: { "tikz-cd": "" },
    });
    if (!svg.startsWith("<svg") || !svg.endsWith("</svg>"))
      throw Error("Invalid TikZ output: " + name);
    const image = await embedFonts(svg);
    await writeFile(join(directory, name), image);
    console.log("[tikz]", name, Buffer.byteLength(image), "bytes");
  }
}
