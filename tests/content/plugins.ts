import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import expressiveCode, {
  type RehypeExpressiveCodeOptions,
} from "rehype-expressive-code";
import katex from "rehype-katex";
import gfm from "remark-gfm";
import math from "remark-math";
import { extensions } from "./extensions";
import type { PluggableList, Plugin } from "unified";
import type { Root } from "mdast";
import { inspectProse, type Inspection } from "./inspect";
const codeOptions: RehypeExpressiveCodeOptions = {
  plugins: [pluginLineNumbers()],
  defaultProps: { showLineNumbers: false },
  frames: { showCopyToClipboardButton: false },
};

export const remarkPlugins: PluggableList = [gfm, math, extensions];
export const rehypePlugins: PluggableList = [
  katex,
  [expressiveCode, codeOptions],
];

export function buildOptions(source: string, filename: string) {
  return articleOptions(source, ({ warnings }) => {
    for (const warning of warnings) {
      console.warn(
        `[content] ${filename}:${warning.line ?? "?"} ${warning.kind}`,
      );
    }
  });
}

// Each document gets a separate report. Collect KaTeX messages before MDX returns JSX.
export function articleOptions(
  source: string,
  report?: (result: Inspection) => void,
) {
  if (!report) return { remarkPlugins, rehypePlugins };
  const result: Inspection = { warnings: [] };
  const inspect: Plugin<[], Root> = () => (tree) => {
    result.warnings = inspectProse(tree, source).warnings;
  };
  const finish: Plugin = () => (_, file) => {
    for (const message of file.messages) {
      if (message.source === "rehype-katex") {
        // Block math uses a generated code node. Its enclosing pre keeps the source line.
        const parent = message.ancestors?.findLast(
          (node) => node.position && node.type !== "root",
        );
        const line = message.line ?? parent?.position?.start.line;
        result.warnings.push({ line, kind: "katex" });
      }
    }
    result.warnings.sort((a, b) => (a.line ?? Infinity) - (b.line ?? Infinity));
    report(result);
  };
  return {
    remarkPlugins: [inspect, ...remarkPlugins],
    rehypePlugins: [...rehypePlugins, finish],
  };
}
