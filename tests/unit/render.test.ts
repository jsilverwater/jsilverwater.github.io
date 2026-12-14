import { describe, expect, test } from "vitest";
import { evaluate } from "@mdx-js/mdx";
import * as runtime from "react/jsx-runtime";
import { renderToStaticMarkup } from "react-dom/server";
import { codeFixture, samples } from "../content/code";
import { renderFixture, remarkPlugins, rehypePlugins } from "../content/render";

function verifyCode(html: string) {
  const frames = html.match(/<figure\b[\s\S]*?<\/figure>/g) ?? [];
  expect(frames).toHaveLength(samples.length);
  samples.forEach(
    (
      { meta, lines, numbers, title, highlighted, inserted = [], deleted = [] },
      index,
    ) => {
      const frame = frames[index];
      expect(frame).toContain('data-language="bash"');
      expect(frame).toContain("is-terminal");
      expect(frame).toContain('<span style="--0:');
      expect(frame.includes("has-title"), meta).toBe(Boolean(title));
      if (title) expect(frame).toContain(`>${title}</span>`);
      const numbersFound = Array.from(
        frame.matchAll(/class="ln"[^>]*>(\d+)</g),
        (m) => Number(m[1]),
      );
      expect(numbersFound, meta).toEqual(
        numbers ? lines.map((_, i) => i + 1) : [],
      );
      const classes = Array.from(
        frame.matchAll(/class="ec-line([^"]*)"/g),
        (m) => m[1],
      );
      for (const [kind, expected] of Object.entries({
        mark: highlighted,
        ins: inserted,
        del: deleted,
      })) {
        expect(
          classes.flatMap((name, i) =>
            name.split(" ").includes(kind) ? [i + 1] : [],
          ),
          `${meta} (${kind})`,
        ).toEqual(expected);
      }
    },
  );
}

describe.each(["md", "mdx"] as const)("%s", (format) => {
  test("keeps each fence's language, title, line numbers and selected ranges independent", async () => {
    verifyCode(await renderFixture(format, codeFixture));
  });
  test("renders inline and block math and a GFM table", async () => {
    const html = await renderFixture(
      format,
      "$x^2$\n\n$$\na+b\n$$\n\n| x |\n|---|\n| 1 |",
    );
    expect(html.match(/class="katex"/g)).toHaveLength(2);
    expect(html).toContain("katex-display");
    expect(html).toContain("<table>");
  });
});

test("direct MDX compilation handles the same code fences", async () => {
  const { default: Content } = await evaluate(codeFixture, {
    ...runtime,
    remarkPlugins,
    rehypePlugins,
  });
  verifyCode(renderToStaticMarkup(Content({})));
});

test("malformed MDX fails compilation", async () => {
  await expect(renderFixture("mdx", "<Unclosed>")).rejects.toThrow();
});
