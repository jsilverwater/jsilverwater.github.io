import { expect, test } from "vitest";
import { unified } from "unified";
import parse from "remark-parse";
import { replaceTikz } from "../../src/lib/markdown/tikz";
import { renderFixture } from "../content/render";
import { article } from "../export/tikz-fixture.mjs";

test.each(["md", "mdx"] as const)(
  "%s routes only TikZ fences to SVG",
  async (format) => {
    const html = await renderFixture(format, article);
    const images = Array.from(
      html.matchAll(/<img [^>]*src="(\/generated\/tikz-[a-f0-9]{64}\.svg)"/g),
      (match) => match[1],
    );
    expect(images).toHaveLength(2);
    expect(new Set(images).size).toBe(2);
    expect(html.match(/class="katex"/g)).toHaveLength(1);
    expect(html).toContain('data-language="bash"');
    expect(html).not.toContain('data-language="tikz"');
    expect(html).not.toContain("\\begin{tikz");
  },
);

test("identical drawings share a file even with different alternative text", () => {
  const code = String.raw`\begin{tikzpicture}\draw (0,0)--(1,1);\end{tikzpicture}`;
  const block = ["```tikz", code, "```"].join("\n");
  const source = [
    block,
    block.replace("tikz", 'tikz alt="Diagonal"'),
    "````text",
    block,
    "````",
  ].join("\n");
  const files: string[] = [];
  replaceTikz(unified().use(parse).parse(source), (name, body) => {
    files.push(name);
    expect(body).toBe(code);
  });
  expect(files).toHaveLength(2);
  expect(files[0]).toBe(files[1]);
});
