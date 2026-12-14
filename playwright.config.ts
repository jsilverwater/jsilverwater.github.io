import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";

export default defineConfig({
  testDir: "./tests/e2e",
  webServer: { command: "python tests/export/serve.py 4173", url: baseURL },
  use: { baseURL, browserName: "chromium" },
  projects: [
    {
      name: "desktop",
      use: { viewport: { width: 1440, height: 900 }, colorScheme: "light" },
    },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, colorScheme: "dark" },
    },
  ],
});
