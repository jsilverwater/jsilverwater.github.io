import { describe, expect, test } from "vitest";
import { matchesTag, type Inspection } from "../content/inspect";
import { renderFixture } from "../content/render";

test("parent lookups use slash boundaries without creating categories", () => {
  const tags = ["math/group/finite", "수학/대수"];
  for (const query of ["#Math", "math/group", "#math/group/finite", "수학"]) {
    expect(matchesTag(tags, query)).toBe(true);
  }
  for (const query of ["#", "mat", "group", "math/groups", "수"]) {
    expect(matchesTag(tags, query)).toBe(false);
  }
  expect(matchesTag(["mathematics"], "#math")).toBe(false);
  expect(tags).toEqual(["math/group/finite", "수학/대수"]);
});

describe.each(["md", "mdx"] as const)("%s prose inspection", (format) => {
  test("reports unsupported links by body line without replacing content or warning on examples", async () => {
    const source = [
      "Intro",
      "[[Group theory]]",
      "![[diagram.png]]",
      "",
      "`[[example]]` $[[x]]$",
      "",
      "\\[[escaped]]",
      "",
      "```text",
      "[[ignored]]",
      "```",
      "",
      "After #RealTag",
    ].join("\r\n");
    const reports: Inspection[] = [];
    const html = await renderFixture(format, source, (report) => {
      reports.push(report);
    });
    expect(reports).toEqual([
      {
        warnings: [
          { line: 2, kind: "wikilink" },
          { line: 3, kind: "embed" },
        ],
      },
    ]);
    expect(html).toContain("[[Group theory]]");
    expect(html).toContain("![[diagram.png]]");
    expect(html).toContain("After #RealTag");
    expect(html).not.toContain("<a ");
  });
});
