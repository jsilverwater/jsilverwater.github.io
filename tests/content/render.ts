import { compileMDX } from "next-mdx-remote/rsc";
import { renderToStaticMarkup } from "react-dom/server";

import stringify from "rehype-stringify";
import parse from "remark-parse";
import rehype from "remark-rehype";
import { unified } from "unified";
import { articleOptions } from "../../src/lib/markdown/plugins";
export { remarkPlugins, rehypePlugins } from "../../src/lib/markdown/plugins";
import type { Inspection } from "../../src/lib/markdown/inspect";

// Only compile trusted fixtures. No content from the public site or a vault.
export async function renderFixture(
  format: "md" | "mdx",
  source: string,
  report?: (inspection: Inspection) => void,
) {
  const options = articleOptions(source, report);
  if (format === "mdx") {
    const { content } = await compileMDX({
      source,
      options: { mdxOptions: options },
    });
    return renderToStaticMarkup(content);
  }
  return String(
    await unified()
      .use(parse)
      .use(options.remarkPlugins)
      .use(rehype)
      .use(options.rehypePlugins)
      .use(stringify)
      .process(source),
  );
}
