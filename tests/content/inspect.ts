import { z } from "zod";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";

export type Inspection = {
  warnings: {
    line: number | undefined;
    kind: "wikilink" | "embed" | "raw-html" | "mdx-expression" | "katex";
  }[];
};

const tag = z
  .string()
  .trim()
  .min(1)
  .regex(/^(?!\p{N}+$)[^#\s/]+(?:\/[^#\s/]+)*$/u);
export const yamlTags = z
  .array(tag)
  .default([])
  .transform((values) => {
    const unique = new Map<string, string>();
    for (const value of values) {
      const key = value.toLowerCase();
      if (!unique.has(key)) unique.set(key, value);
    }
    return [...unique.values()];
  });

export function matchesTag(tags: string[], query: string) {
  const key = query.replace(/^#/, "").toLowerCase();
  if (!key) return false;
  return tags.some((tag) => {
    const value = tag.toLowerCase();
    return value === key || value.startsWith(key + "/");
  });
}

// The parser unescapes brackets. Inspect source spans to preserve the distinction.
export function inspectProse(tree: Root, source: string): Inspection {
  const warnings: Inspection["warnings"] = [];
  visit(tree, (node) => {
    if (!node.position) return;
    const line = node.position.start.line;
    if (node.type === "html") warnings.push({ line, kind: "raw-html" });
    if (
      node.type === "mdxTextExpression" ||
      node.type === "mdxFlowExpression"
    ) {
      warnings.push({ line, kind: "mdx-expression" });
    }
  });
  visit(tree, "text", ({ position }) => {
    if (!position) return;
    const text = source.slice(position.start.offset, position.end.offset);
    const links = /(?<![\\!])!?\[\[[^\]\r\n]+\]\]/gu;
    for (const match of text.matchAll(links)) {
      const line =
        position.start.line + text.slice(0, match.index).split("\n").length - 1;
      warnings.push({
        line,
        kind: match[0].startsWith("!") ? "embed" : "wikilink",
      });
    }
  });
  return { warnings };
}
