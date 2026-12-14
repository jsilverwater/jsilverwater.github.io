import katex from "rehype-katex";
import math from "remark-math";
import type { Plugin } from "unified";
import type { Inspection } from "./inspect";

export const mathSyntax = math;
export const mathRenderer = katex;

export function mathWarnings(result: Inspection): Plugin {
  return () => (_, file) => {
    for (const message of file.messages) {
      if (message.source !== "rehype-katex") continue;
      // Block math uses a generated code node. Its enclosing pre keeps the source line.
      const parent = message.ancestors?.findLast(
        (node) => node.position && node.type !== "root",
      );
      const line = message.line ?? parent?.position?.start.line;
      result.warnings.push({ line, kind: "katex" });
    }
  };
}
