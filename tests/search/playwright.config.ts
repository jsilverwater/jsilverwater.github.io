import { defineConfig } from "@playwright/test";
const baseURL = "http://127.0.0.1:4177";
export default defineConfig({
  testMatch: "engines.spec.ts",
  use: { baseURL, browserName: "chromium" },
  outputDir: "../../test-results/engines",
  webServer: {
    command:
      "python -m http.server 4177 --bind 127.0.0.1 --directory ../../out",
    url: baseURL,
  },
});
