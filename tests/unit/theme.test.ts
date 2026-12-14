import { expect, test } from "vitest";
import { nextTheme } from "../../src/lib/theme";

test.each([
  [undefined, true, "light"],
  [undefined, false, "dark"],
  ["invalid", true, "light"],
  ["light", true, "dark"],
  ["dark", false, "light"],
] as const)(
  "toggles choice %s with system dark %s",
  (choice, system, expected) => {
    expect(nextTheme(choice, system)).toBe(expected);
  },
);
