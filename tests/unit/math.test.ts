import { describe, expect, test } from "vitest";
import type { Inspection } from "../../src/lib/markdown/inspect";
import { renderFixture } from "../content/render";

const valid = [
  String.raw`\begin{aligned}a&=b\\c&=d\end{aligned}`,
  String.raw`\begin{pmatrix}1&0\\0&1\end{pmatrix}`,
  String.raw`\begin{cases}0&x<0\\1&x\ge0\end{cases}`,
  String.raw`\sum_{k=0}^{n}\binom nk=2^n\tag{1}`,
  String.raw`\begin{CD}A @>>> B \\ @VVV @VVV \\ C @>>> D\end{CD}`,
  String.raw`\begin{align}a&=1\\b&=2\end{align}`,
];

const unsupported = [
  String.raw`E=mc^2\label{energy}`,
  String.raw`\eqref{energy}`,
  String.raw`\begin{prooftree}\AxiomC{P}\UnaryInfC{Q}\end{prooftree}`,
  String.raw`\begin{tikzcd}A\arrow[r]&B\end{tikzcd}`,
];

describe.each(["md", "mdx"] as const)("%s math", (format) => {
  test.each(valid)("renders %s without a warning", async (formula) => {
    const reports: Inspection[] = [];
    const html = await renderFixture(
      format,
      "$$\n" + formula + "\n$$",
      (report) => reports.push(report),
    );
    expect(html).toContain('class="katex-display"');
    expect(reports).toEqual([{ warnings: [] }]);
  });
  test.each(unsupported)("reports %s and continues", async (formula) => {
    const reports: Inspection[] = [];
    const html = await renderFixture(
      format,
      "Intro\n\n$$\n" + formula + "\n$$\n\nEnd",
      (report) => reports.push(report),
    );
    expect(reports).toEqual([{ warnings: [{ kind: "katex", line: 3 }] }]);
    expect(html).toContain("<p>End</p>");
  });
});
