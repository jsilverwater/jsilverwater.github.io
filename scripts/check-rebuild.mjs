import { verifyExport } from "./verify-export.mjs";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { resolve, join } from "node:path";

mkdirSync("playwright-report", { recursive: true });
const cwd = mkdtempSync(resolve("playwright-report/rebuild-"));
console.log(cwd);
const file = (path) => join(cwd, path);
const read = (path) => readFileSync(file(path), "utf8");
for (const path of [
  "src",
  "package.json",
  "tsconfig.json",
  "postcss.config.mjs",
])
  cpSync(path, file(path), { recursive: true });
writeFileSync(
  file("next.config.ts"),
  readFileSync("next.config.ts", "utf8").replace(
    "trailingSlash:",
    "turbopack: { root: " + JSON.stringify(resolve(".")) + " }, trailingSlash:",
  ),
);
mkdirSync(file("content/posts"), { recursive: true });
function build(label, expected, missing = "error") {
  const result = spawnSync(
    process.execPath,
    [resolve("node_modules/next/dist/bin/next"), "build"],
    {
      cwd,
      encoding: "utf8",
      env: {
        ...process.env,
        NEXT_TELEMETRY_DISABLED: "1",
        BLOG_MISSING_IMAGE: missing,
        BLOG_SLUG: "unicode",
      },
    },
  );
  if (result.error) throw result.error;
  const log = result.stdout + result.stderr;
  writeFileSync(file(label + ".log"), log);
  if (result.status !== (expected ? 1 : 0) || (expected && !expected.test(log)))
    throw Error(label + "\n" + log.slice(-1500));
  console.log(label, result.status ? "rejected as expected" : "built");
  if (!expected) verifyExport(cwd);
  return log;
}
function post(path, slug, tag, text) {
  writeFileSync(
    file("content/posts/" + path),
    [
      "---",
      "title: " + slug,
      "slug: " + slug,
      "date: 2025-01-01",
      "description: Sample",
      "tags: [" + tag + "]",
      "---",
      text,
    ].join("\n"),
  );
}
const index = () => JSON.parse(read("out/search-index.json"));
post("a.md", "former", "OldTag", "OldPhrase");
post("b.mdx", "kept", "OldTag", "OldPhrase");
build("initial");
assert.equal(index().length, 2);
assert.ok(existsSync(file("out/posts/former/index.html")));
renameSync(file("content/posts/a.md"), file("retired.md"));
post("b.mdx", "kept", "NewTag", "NewPhrase");
post("c.md", "added", "OtherTag", "[[Unknown]]");
assert.match(build("revised"), /wikilink/i);
assert.deepEqual(
  index().map((p) => p.slug),
  ["added", "kept"],
);
assert.ok(!existsSync(file("out/posts/former/index.html")));
for (const path of [
  "index.html",
  "posts/index.html",
  "posts/kept/index.html",
  "categories/index.html",
  "search-index.json",
]) {
  const value = read("out/" + path);
  assert.doesNotMatch(value, /OldTag|OldPhrase|\/posts\/former/);
  assert.match(value, /NewTag/);
}
post("c.md", "added", "OtherTag", "![diagram](/images/missing.png)");
build("missing", /Missing image/);
assert.match(build("warning", null, "warn"), /Missing image/);
assert.ok(!read("out/posts/added/index.html").includes("/images/missing.png"));
post("c.md", "added", "OtherTag", "Valid body");
post("b.mdx", "kept", "NewTag", "<Oops>");
build("invalid", /b\.mdx/);
renameSync(file("content/posts/c.md"), file("moved.md"));
renameSync(file("content/posts/b.mdx"), file("moved.mdx"));
build("empty");
assert.deepEqual(index(), []);
assert.match(read("out/posts/index.html"), /No posts yet/);
for (const slug of ["_empty", "kept", "added"]) {
  assert.ok(!existsSync(file("out/posts/" + slug + "/index.html")), slug);
  assert.ok(!read("out/index.html").includes("/posts/" + slug + "/"));
}
console.log("Rebuild checks passed");
