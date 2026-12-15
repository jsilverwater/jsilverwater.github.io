import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { compareNewest } from "../src/lib/content/options.ts";

const docs = JSON.parse(await readFile("out/search-index.json", "utf8"));
assert.ok(docs.length, "Search review requires example posts");
assert.deepEqual(
  docs.map((p) => p.slug),
  docs.toSorted(compareNewest).map((p) => p.slug),
  "Search index must follow the list order",
);
console.log("Verified search order for", docs.length, "posts");
