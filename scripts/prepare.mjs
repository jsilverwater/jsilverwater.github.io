import { mkdir, copyFile, readFile, writeFile, rename } from "node:fs/promises";
import matter from "gray-matter";
import { createHash } from "node:crypto";
import { createProcessor } from "@mdx-js/mdx";
import { unified } from "unified";
import parse from "remark-parse";
import gfm from "remark-gfm";
import math from "remark-math";
import { sources } from "../src/lib/content/sources.ts";
import { replaceTikz } from "../src/lib/markdown/tikz.ts";
import { writeTikzImages } from "../src/lib/markdown/tikz-svg.mjs";

const dir = "public/generated";
const diagrams = new Map();
for (const [file, raw] of Object.entries(sources())) {
  if (!raw.includes("tikz")) continue;
  try {
    const { content, data } = matter(raw);
    const date =
      data.date instanceof Date
        ? data.date.toISOString().slice(0, 10)
        : data.date;
    if (
      process.env.BLOG_FUTURE === "omit" &&
      date >
        new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Seoul" }).format(
          new Date(),
        )
    )
      continue;
    const parser = /\.mdx$/i.test(file)
      ? createProcessor({ remarkPlugins: [gfm, math] })
      : unified().use(parse).use(gfm).use(math);
    replaceTikz(parser.parse(content), (name, code) =>
      diagrams.set(name, code),
    );
  } catch (cause) {
    throw Error(file + ": " + cause.message, { cause });
  }
}
await mkdir(dir, { recursive: true });
const cache = ".content-cache";
await mkdir(cache, { recursive: true });
const manifest = cache + "/tikz.json";
const previous = JSON.parse(
  await readFile(manifest, "utf8").catch((error) => {
    if (error.code === "ENOENT") return "{}";
    throw error;
  }),
);
const digest = async (name) =>
  createHash("sha256")
    .update(await readFile(dir + "/" + name))
    .digest("hex");
for (const [name, hash] of Object.entries(previous)) {
  if (!/^tikz-[0-9a-f]{64}\.svg$/.test(name) || diagrams.has(name)) continue;
  if ((await digest(name).catch(() => null)) === hash)
    await rename(dir + "/" + name, cache + "/" + name);
}
await writeTikzImages(diagrams, dir);
const current = {};
for (const name of diagrams.keys()) current[name] = await digest(name);
await writeFile(manifest, JSON.stringify(current));
await copyFile(
  "node_modules/mermaid/dist/mermaid.min.js",
  dir + "/mermaid.min.js",
);
