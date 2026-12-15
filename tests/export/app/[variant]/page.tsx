import { evaluate } from "@mdx-js/mdx";
import { compileMDX } from "next-mdx-remote/rsc";
import * as runtime from "react/jsx-runtime";
import type { ComponentProps } from "react";
import {
  buildOptions,
  remarkPlugins,
  rehypePlugins,
} from "../../../../src/lib/markdown/plugins";
import { diagram } from "../../diagram.mjs";
import { Counter, LiveDiagram } from "../widgets";

export function generateStaticParams() {
  return ["remote-static", "remote-live", "direct-static", "direct-live"].map(
    (variant) => ({ variant }),
  );
}

const source = [
  "# 군론 실험",
  "",
  "$x^2$",
  "",
  "> [!note]- Proof",
  "> 설명",
  "",
  '```bash showLineNumbers title="Example" ins={1} del={2}',
  "echo new",
  "echo old",
  "```",
  "",
  "```mermaid",
  diagram,
  "```",
  "",
  "<Counter />",
].join("\n");

export default async function Page({
  params,
}: {
  params: Promise<{ variant: string }>;
}) {
  const { variant } = await params;
  const components = {
    Counter,
    pre(props: ComponentProps<"pre">) {
      if (props.className !== "diagram-source") return <pre {...props} />;
      if (props.children !== diagram) throw Error("Unexpected Mermaid source");
      if (variant.endsWith("-live")) return <LiveDiagram source={diagram} />;
      return (
        <picture>
          <source
            media="(prefers-color-scheme: dark)"
            srcSet="/generated/dark.svg"
          />
          <img alt="Input to Output" src="/generated/default.svg" />
        </picture>
      );
    },
  };
  if (variant.startsWith("remote-")) {
    const options = buildOptions(source, `${variant}.mdx`);
    const { content } = await compileMDX({
      source,
      components,
      options: { mdxOptions: options },
    });
    return content;
  }
  const { default: Content } = await evaluate(source, {
    ...runtime,
    remarkPlugins,
    rehypePlugins,
  });
  return <Content components={components} />;
}
