import { test, expect } from "vitest";
import { indexDocument } from "../../src/lib/search/indexer";
import {
  resultsFor,
  segments,
  settings,
  suggestTags,
  type SearchDocument,
} from "../../src/lib/search/query";
import { getPosts } from "../../src/lib/content/posts";

const options = settings(new URLSearchParams());
const docs = getPosts().map(indexDocument);

test("body text, title and YAML are searchable without metadata leakage", () => {
  for (const [query, slug] of [
    ["정사각형", "square-symmetry"],
    ["midpoint", "binary-search"],
    ["GroupTheory", "square-symmetry"],
    ["COUNTING", "handshakes"],
  ]) {
    const [hit] = resultsFor(docs, query, options);
    expect(hit.slug).toBe(slug);
    expect(hit).not.toHaveProperty("description");
    expect(hit).not.toHaveProperty("body");
  }
  expect(resultsFor(docs, "A single invariant", options)).toEqual([]);
  expect(resultsFor(docs, "", options)).toEqual([]);
  expect(JSON.stringify(docs)).not.toContain("begin{tikzpicture}");
});

test("rank, excerpt and tag options are independent", () => {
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
  expect(resultsFor(items, "algebra", options)[0].snippet).toBe("Introduction");
  expect(resultsFor(items, "algebra", options)[0].slug).toBe("a");
  expect(
    resultsFor(items, "algebra", { ...options, latest: true })[0].slug,
  ).toBe("b");
  expect(resultsFor(items, "algebra", options, ["b"])).toHaveLength(1);
  expect(suggestTags(items, "#math")[0]).toEqual({ tag: "math", count: 2 });
});
test("rank uses the strongest field per word, then date and slug", () => {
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
  ];
  expect(
    resultsFor(items, "linear matrix", options).map((p) => p.slug),
  ).toEqual(["a", "z", "b", "c"]);
});
test("long matches are centered in the excerpt and marks are literal", () => {
  const post = {
    ...docs[0],
    body: "가".repeat(400) + " [x]+ <img> " + "나".repeat(400),
  };
  const [{ snippet }] = resultsFor([post], "[x]+", options);
  expect(Array.from(snippet)).toHaveLength(132);
  const chunks = segments(snippet, "[x]+ <img>");
  expect(chunks.map((p) => p.value).join("")).toBe(snippet);
  expect(chunks.filter((p) => p.mark).map((p) => p.value)).toEqual([
    "[x]+",
    "<img>",
  ]);
});
