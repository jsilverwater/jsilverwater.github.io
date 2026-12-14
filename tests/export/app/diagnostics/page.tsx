import { compileMDX } from "next-mdx-remote/rsc";
import { buildOptions } from "../../../../src/lib/markdown/plugins";

// Intentionally unsupported constructs exercise the test build's warning path.
const source = [
  "<kbd>K</kbd>",
  "",
  "[[Example]]",
  "",
  "$$",
  "\\eqref{energy}",
  "$$",
  "",
  "Calculation: {1 + 2}",
  "",
  "## End of article",
].join("\n");

export default async function Diagnostics() {
  const { content } = await compileMDX({
    source,
    options: { mdxOptions: buildOptions(source, "diagnostics.mdx") },
  });
  return content;
}
