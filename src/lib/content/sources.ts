import { readdirSync, readFileSync, lstatSync } from "node:fs";
import { join } from "node:path";

export function sources(
  root = process.env.BLOG_TEST_FIXTURES === "1"
    ? "tests/fixtures/posts"
    : "content/posts",
) {
  const files: Record<string, string> = {};
  function walk(dir: string) {
    if (lstatSync(dir).isSymbolicLink())
      throw Error("Linked content directory: " + dir);
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".")) continue;
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (entry.isFile() && /\.mdx?$/i.test(entry.name))
        files[path] = readFileSync(path, "utf8");
    }
  }
  walk(root);
  return files;
}
