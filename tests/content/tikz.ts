import { createHash } from "node:crypto";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";

export function replaceTikz(
  tree: Root,
  collect?: (name: string, code: string) => void,
) {
  visit(tree, "code", (node, index, parent) => {
    if (node.lang !== "tikz" || !parent || index === undefined) return;
    const hash = createHash("sha256").update(node.value).digest("hex");
    const name = `tikz-${hash}.svg`;
    collect?.(name, node.value);
    const alt = node.meta?.match(/^alt="([^"]+)"$/)?.[1] ?? "TikZ diagram";
    parent.children[index] = {
      type: "paragraph",
      children: [{ type: "image", url: "/generated/" + name, alt }],
    };
  });
}

export function tikzBlocks() {
  return (tree: Root) => replaceTikz(tree);
}
