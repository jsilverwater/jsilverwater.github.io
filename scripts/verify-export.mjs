import { existsSync, readFileSync, renameSync, mkdtempSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

export function verifyExport(root) {
  const read = (name) => readFileSync(join(root, "out", name), "utf8");
  const posts = JSON.parse(read("search-index.json"));
  for (const { slug } of posts) {
    const html = read("posts/" + slug + "/index.html");
    if (!html.includes("<article")) throw Error("Missing article for " + slug);
  }
  // The reserved route is generated solely to satisfy the empty export.
  const placeholder = "posts/_empty";
  if (!posts.length && existsSync(join(root, "out", placeholder))) {
    if (
      !read(placeholder + "/index.html").includes("__next_error__") ||
      existsSync(join(root, "public", placeholder))
    )
      throw Error("Unexpected content at " + placeholder);
    renameSync(
      join(root, "out", placeholder),
      join(mkdtempSync(join(root, ".next", "empty-")), "_empty"),
    );
  }
  console.log("Verified static articles:", posts.length);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href)
  verifyExport(process.cwd());
