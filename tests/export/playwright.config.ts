import { defineConfig } from "@playwright/test";
import base from "../../playwright.config";

const baseURL = "http://127.0.0.1:4174";
export default defineConfig({
  projects: base.projects,
  testMatch: ["comparison.spec.ts", "tikz.spec.ts"],
  workers: 2,
  webServer: {
    command: "python serve.py",
    url: baseURL + "/remote-static/",
    stderr: "ignore",
  },
  use: { baseURL, browserName: "chromium" },
});
