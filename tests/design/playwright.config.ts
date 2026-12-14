import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4175";

export default defineConfig({
  testMatch: "review.spec.ts",
  outputDir: "../../test-results/design",
  workers: 2,
  webServer: {
    command:
      "python -m http.server 4175 --bind 127.0.0.1 --directory ../../out",
    url: baseURL,
  },
  use: { baseURL, browserName: "chromium" },
});
