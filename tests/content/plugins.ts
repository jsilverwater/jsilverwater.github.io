import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import expressiveCode, {
  type RehypeExpressiveCodeOptions,
} from "rehype-expressive-code";
import katex from "rehype-katex";
import gfm from "remark-gfm";
import math from "remark-math";
import { extensions } from "./extensions";
import type { PluggableList } from "unified";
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
