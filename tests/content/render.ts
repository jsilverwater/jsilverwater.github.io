import { compileMDX } from "next-mdx-remote/rsc";
import { renderToStaticMarkup } from "react-dom/server";

import stringify from "rehype-stringify";
import parse from "remark-parse";
import rehype from "remark-rehype";
import { unified, type PluggableList } from "unified";
import type { Root } from "mdast";
import { remarkPlugins, rehypePlugins } from "./plugins";
export { remarkPlugins, rehypePlugins } from "./plugins";
import { inspectProse, type Inspection } from "./inspect";

// Only compile trusted fixtures. No content from the public site or a vault.
export async function renderFixture(
  format: "md" | "mdx",
  source: string,
  report?: (inspection: Inspection) => void,
) {
  const plugins: PluggableList = report
    ? [
        () => (tree: Root) => report(inspectProse(tree, source)),
        ...remarkPlugins,
      ]
    : remarkPlugins;
  if (format === "mdx") {
    const { content } = await compileMDX({
      source,
      options: { mdxOptions: { remarkPlugins: plugins, rehypePlugins } },
    });
    return renderToStaticMarkup(content);
  }
  return String(
    await unified()
      .use(parse)
      .use(plugins)
      .use(rehype)
      .use(rehypePlugins)
      .use(stringify)
      .process(source),
  );
}
