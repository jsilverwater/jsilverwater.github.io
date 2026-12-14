import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import Home from "../../src/app/page";

test("the home page renders its heading without a browser", () => {
  const html = renderToStaticMarkup(createElement(Home));
  expect(html).toContain("Mathematics &amp; Computer Science</h1>");
});
