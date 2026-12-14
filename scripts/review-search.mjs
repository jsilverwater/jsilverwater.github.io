import { readFile } from "node:fs/promises";
import * as pagefind from "../node_modules/.search-review/node_modules/pagefind/lib/index.js";

const docs = JSON.parse(await readFile("out/search-index.json", "utf8"));
const { index, errors } = await pagefind.createIndex();
if (!index) throw Error(errors.join("\n"));
try {
  for (const { title, slug, tags, body } of docs) {
    const result = await index.addCustomRecord({
      url: "/posts/" + slug + "/",
      language: "en",
      content: [title, ...tags, body].join(" "),
      meta: { title, slug },
    });
    if (result.errors.length) throw Error(result.errors.join("\n"));
  }
  const result = await index.writeFiles({ outputPath: "out/pagefind" });
  if (result.errors.length) throw Error(result.errors.join("\n"));
  console.log("Pagefind comparison:", docs.length, "articles");
} finally {
  await index.deleteIndex();
  await pagefind.close();
}
