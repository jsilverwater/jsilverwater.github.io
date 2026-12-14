import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers";
import { compileMDX } from "next-mdx-remote/rsc";
import { renderToStaticMarkup } from "react-dom/server";
import expressiveCode, {
  type RehypeExpressiveCodeOptions,
} from "rehype-expressive-code";
import katex from "rehype-katex";
import stringify from "rehype-stringify";
import gfm from "remark-gfm";
import math from "remark-math";
import parse from "remark-parse";
import rehype from "remark-rehype";
import { unified, type PluggableList } from "unified";
import { extensions } from "./extensions";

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

// Only compile trusted fixtures. No content from the public site or a vault.
export async function renderFixture(format: "md" | "mdx", source: string) {
  if (format === "mdx") {
    const { content } = await compileMDX({
      source,
      options: { mdxOptions: { remarkPlugins, rehypePlugins } },
    });
    return renderToStaticMarkup(content);
  }
  return String(
    await unified()
      .use(parse)
      .use(remarkPlugins)
      .use(rehype)
      .use(rehypePlugins)
      .use(stringify)
      .process(source),
  );
}
