import { defineConfig } from "@playwright/test";
import base from "../../playwright.config";

export default defineConfig({
  projects: base.projects,
  workers: 2,
  testMatch: "publication.spec.ts",
  use: { baseURL: "http://127.0.0.1:4178", browserName: "chromium" },
  webServer: {
    command: "python tests/export/serve.py 4178",
    cwd: process.cwd(),
    url: "http://127.0.0.1:4178",
  },
  outputDir: "../../test-results/site",
});
