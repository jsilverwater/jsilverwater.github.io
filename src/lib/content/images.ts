import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";
import { policy } from "./options";

export function checkImage(url: string, file: string, mode = policy.missing) {
  if (/^https?:\/\//i.test(url)) return url;
  const path = decodeURIComponent(url.split(/[?#]/)[0]);
  if (
    !path.startsWith("/images/") ||
    path.includes("\\") ||
    path.split("/").includes("..")
  )
    throw Error(file + ": expected /images/ path or HTTP(S) URL: " + url);
  const local = join("public", path);
  if (existsSync(local) && statSync(local).isFile()) return url;
  const message = file + ": Missing image " + url;
  if (mode === "error") throw Error(message);
  console.warn("[content] " + message);
  return undefined;
}

export function imageChecks(file: string) {
  return () => (tree: Root) => {
    visit(tree, "image", (node, index, parent) => {
      const found = checkImage(
        node.url,
        file + ":" + (node.position?.start.line ?? "?"),
      );
      if (!found && parent && index !== undefined)
        parent.children[index] = { type: "text", value: node.alt ?? "" };
    });
  };
}
