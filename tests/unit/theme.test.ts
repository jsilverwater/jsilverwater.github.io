import { expect, test } from "vitest";
import { readTheme } from "../../src/lib/theme";

test.each([
  [undefined, "browser"],
  ["browser", "browser"],
  ["invalid", "browser"],
  ["light", "light"],
  ["dark", "dark"],
] as const)("reads %s as %s", (value, expected) => {
  expect(readTheme(value)).toBe(expected);
});
