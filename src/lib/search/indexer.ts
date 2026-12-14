import type { Article } from "../content/posts";
import { createProcessor } from "@mdx-js/mdx";
import { unified } from "unified";
import parse from "remark-parse";
import gfm from "remark-gfm";
import math from "remark-math";
import { visit } from "unist-util-visit";
import type { Root } from "mdast";
import type { SearchDocument } from "./query";

export function indexDocument(post: Article): SearchDocument {
  const processor =
    post.format === "mdx"
      ? createProcessor({ remarkPlugins: [gfm, math] })
      : unified().use(parse).use(gfm).use(math);
  let tree: Root;
  try {
    tree = processor.parse(post.content) as Root;
  } catch (cause) {
    throw Error(
      post.file +
        ": " +
        (cause instanceof Error ? cause.message : String(cause)),
      { cause },
    );
  }
  const parts: string[] = [];
  visit(tree, (node) => {
    switch (node.type) {
      case "text":
      case "inlineMath":
      case "math":
      case "inlineCode":
        parts.push(node.value);
        break;
      case "code":
        if (node.lang !== "tikz") parts.push(node.value);
        break;
      case "image":
        if (node.alt) parts.push(node.alt);
        break;
    }
  });
  const { title, slug, date, thumbnail, tags } = post;
  return {
    title,
    slug,
    date,
    thumbnail,
    tags,
    body: parts.join(" ").replace(/\s+/g, " ").trim(),
  };
}
