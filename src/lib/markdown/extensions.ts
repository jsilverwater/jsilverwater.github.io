import type { Root } from "mdast";
import { visit } from "unist-util-visit";

export function extensions() {
  return (tree: Root) => {
    visit(tree, "blockquote", (quote) => {
      const first = quote.children[0];
      if (first?.type !== "paragraph") return;
      const text = first.children[0];
      if (text?.type !== "text") return;
      const marker = /^\[!([\w-]+)\]([+-]?)(?:[ \t]+|(?=\r?\n|$))/.exec(
        text.value,
      );
      if (!marker) return;
      const type = marker[1].toLowerCase();
      const fold = marker[2];
      quote.data = {
        hName: fold ? "details" : "aside",
        hProperties: {
          "data-callout": type,
          ...(fold === "+" ? { open: true } : {}),
        },
      };

      // A title can span several inline nodes, e.g. strong text and math.
      text.value = text.value.slice(marker[0].length);
      const title: typeof first.children = [];
      while (first.children.length) {
        const node = first.children[0];
        if (node.type === "text" && node.value.includes("\n")) {
          const split = node.value.indexOf("\n");
          const before = node.value.slice(0, split).trimEnd();
          if (before) title.push({ type: "text", value: before });
          node.value = node.value.slice(split + 1);
          if (!node.value) first.children.shift();
          break;
        }
        first.children.shift();
        if (node.type === "break") break;
        if (node.type !== "text" || node.value) title.push(node);
      }
      if (!first.children.length) quote.children.shift();
      if (fold || title.length) {
        quote.children.unshift({
          type: "paragraph",
          data: { hName: fold ? "summary" : "header" },
          children: title.length ? title : [{ type: "text", value: type }],
        });
      }
    });
    visit(tree, "code", (node, index, parent) => {
      if (node.lang !== "mermaid" || !parent || index === undefined) return;
      parent.children[index] = {
        type: "paragraph",
        // Paragraph conversion trims indentation after newlines. Keep the code verbatim.
        data: {
          hName: "pre",
          // Keep the source out of Mermaid’s automatic .mermaid scan on window load.
          hProperties: { className: ["diagram-source"] },
          hChildren: [{ type: "text", value: node.value }],
        },
        children: [],
      };
    });
  };
}
