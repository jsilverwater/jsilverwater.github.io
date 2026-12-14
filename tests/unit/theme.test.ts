import { expect, test } from "vitest";
import { nextTheme } from "../../src/lib/theme";

test.each([
  [undefined, "light"],
  ["browser", "light"],
  ["invalid", "light"],
  ["light", "dark"],
  ["dark", "browser"],
] as const)("cycles from %s to %s", (value, expected) => {
  expect(nextTheme(value)).toBe(expected);
});
