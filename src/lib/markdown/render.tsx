import { compileMDX } from "next-mdx-remote/rsc";
import { unified } from "unified";
import parse from "remark-parse";
import rehype from "remark-rehype";
import stringify from "rehype-stringify";
import type { Article } from "../content/posts";
import { imageChecks } from "../content/images";
import { buildOptions } from "./plugins";

export async function renderArticle({
  content: source,
  format,
  file,
}: Article) {
  const options = buildOptions(source, file);
  options.remarkPlugins.unshift(imageChecks(file));
  try {
    if (format === "mdx") {
      const { content } = await compileMDX({
        source,
        options: { mdxOptions: options },
      });
      return content;
    }
    const html = await unified()
      .use(parse)
      .use(options.remarkPlugins)
      .use(rehype)
      .use(options.rehypePlugins)
      .use(stringify)
      .process(source);
    return <div dangerouslySetInnerHTML={{ __html: String(html) }} />;
  } catch (cause) {
    throw Error(
      file + ": " + (cause instanceof Error ? cause.message : String(cause)),
      { cause },
    );
  }
}
