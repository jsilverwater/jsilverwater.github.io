import type { Root } from "mdast";
import { visit } from "unist-util-visit";

// Prototype for one callout form and a browser-rendered diagram.
export function extensions() {
  return (tree: Root) => {
    visit(tree, "blockquote", (quote) => {
      const first = quote.children[0];
      if (first?.type !== "paragraph") return;
      const text = first.children[0];
      if (text?.type !== "text" || !text.value.startsWith("[!note]\n")) return;
      text.value = text.value.slice("[!note]\n".length);
      quote.data = { hName: "aside", hProperties: { "data-callout": "note" } };
    });
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "mermaid" || !parent || index === undefined) return;
      parent.children[index] = {
        type: "paragraph",
        data: { hName: "pre", hProperties: { className: ["mermaid"] } },
        children: [{ type: "text", value: node.value }],
      };
    });
  };
}
