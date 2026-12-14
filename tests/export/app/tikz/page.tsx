import { compileMDX } from "next-mdx-remote/rsc";
import { buildOptions } from "../../../../src/lib/markdown/plugins";
import { article } from "../../tikz-fixture.mjs";
import "./tikz.css";

export default async function TikzPage() {
  const { content } = await compileMDX({
    source: article,
    options: { mdxOptions: buildOptions(article, "tikz.mdx") },
  });
  return <main className="tikz-test">{content}</main>;
}
