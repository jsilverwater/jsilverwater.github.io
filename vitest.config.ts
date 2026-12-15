import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
    env: { BLOG_TEST_FIXTURES: "1" },
  },
});
