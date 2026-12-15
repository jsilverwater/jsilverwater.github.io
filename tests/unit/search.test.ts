import { test, expect } from "vitest";
import { indexDocument } from "../../src/lib/search/indexer";
import {
  resultsFor,
  segments,
  suggestTags,
  type SearchDocument,
} from "../../src/lib/search/query";
import { getPosts } from "../../src/lib/content/posts";

const docs = getPosts().map(indexDocument);

test("body text, title and YAML are searchable without metadata leakage", () => {
  for (const [query, slug] of [
    ["정사각형", "square-symmetry"],
    ["midpoint", "binary-search"],
    ["GroupTheory", "square-symmetry"],
    ["COUNTING", "handshakes"],
  ]) {
    const [hit] = resultsFor(docs, query);
    expect(hit.slug).toBe(slug);
    expect(hit).not.toHaveProperty("description");
    expect(hit).not.toHaveProperty("body");
  }
  expect(resultsFor(docs, "A single invariant")).toEqual([]);
  expect(resultsFor(docs, "")).toEqual([]);
  expect(JSON.stringify(docs)).not.toContain("begin{tikzpicture}");
});

test("newer body matches precede older title matches and retain excerpts", () => {
  const base: SearchDocument = {
    slug: "a",
    date: "2025-01-01",
    title: "Algebra",
    body: "Introduction",
    tags: ["Math/group"],
  };
  const items = [
    base,
    {
      ...base,
      slug: "b",
      title: "Notes",
      date: "2025-03-01",
      body: "More algebra",
    },
  ];
  const hits = resultsFor(items, "algebra");
  expect(hits.map((hit) => hit.slug)).toEqual(["b", "a"]);
  expect(hits[1].snippet).toBe("Introduction");
  expect(suggestTags(items, "#math")[0]).toEqual({ tag: "math", count: 2 });
});
test("all words must match and equal dates use slug order across fields", () => {
  const base = {
    slug: "z",
    title: "linear",
    date: "2025-01-01",
    body: "matrix",
    tags: ["linear"],
  };
  const items = [
    {
      ...base,
      slug: "c",
      title: "notes",
      tags: [],
      body: "linear matrix linear",
    },
    { ...base, slug: "b", title: "notes" },
    base,
    { ...base, slug: "a" },
    { ...base, slug: "d", body: "missing" },
  ];
  expect(resultsFor(items, "linear matrix").map((p) => p.slug)).toEqual([
    "a",
    "b",
    "c",
    "z",
  ]);
});
test("long matches are centered in the excerpt and marks are literal", () => {
  const post = {
    ...docs[0],
    body: "가".repeat(400) + " [x]+ <img> " + "나".repeat(400),
  };
  const [{ snippet }] = resultsFor([post], "[x]+");
  expect(Array.from(snippet)).toHaveLength(132);
  const chunks = segments(snippet, "[x]+ <img>");
  expect(chunks.map((p) => p.value).join("")).toBe(snippet);
  expect(chunks.filter((p) => p.mark).map((p) => p.value)).toEqual([
    "[x]+",
    "<img>",
  ]);
});
