import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import expressiveCode, {
  type RehypeExpressiveCodeOptions,
} from "rehype-expressive-code";
import gfm from "remark-gfm";
import { mathRenderer, mathSyntax, mathWarnings } from "./math";
import { tikzBlocks } from "./tikz";
import { extensions } from "./extensions";
import type { PluggableList, Plugin } from "unified";
import type { Root } from "mdast";
import { inspectProse, type Inspection } from "./inspect";
const codeOptions: RehypeExpressiveCodeOptions = {
  plugins: [pluginLineNumbers()],
  themeCssSelector: (theme) => `[data-theme="${theme.type}"]`,
  defaultProps: { showLineNumbers: false },
  frames: { showCopyToClipboardButton: false },
};

export const remarkPlugins: PluggableList = [
  gfm,
  mathSyntax,
  tikzBlocks,
  extensions,
];
export const rehypePlugins: PluggableList = [
  mathRenderer,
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
  const finish: Plugin = () => () => {
    result.warnings.sort((a, b) => (a.line ?? Infinity) - (b.line ?? Infinity));
    report(result);
  };
  return {
    remarkPlugins: [inspect, ...remarkPlugins],
    rehypePlugins: [...rehypePlugins, mathWarnings(result), finish],
  };
}
