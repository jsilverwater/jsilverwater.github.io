import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test, vi } from "vitest";
import { existsSync } from "node:fs";
import Home from "../../src/app/page";

vi.mock("node:fs", async (importOriginal) => ({
  ...(await importOriginal<typeof import("node:fs")>()),
  existsSync: vi.fn(),
}));

test("the home page renders its heading without a browser", () => {
  vi.mocked(existsSync).mockImplementation(
    (path) => path !== "public/images/hero.jpg",
  );
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).toContain('class="orbit"');
  expect(html).not.toContain("hero.jpg");
  expect(html).toContain("Mathematics &amp; Computer Science</h1>");
});

test("the photo variant exposes a decorative background without changing the heading", () => {
  vi.mocked(existsSync).mockReturnValue(true);
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).not.toContain('class="orbit"');
  expect(html).toContain("hero-photo");
  expect(html).toContain("/images/hero.jpg");
  expect(html).toContain("Mathematics &amp; Computer Science</h1>");
});
