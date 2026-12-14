import type { NextConfig } from "next";

const config: NextConfig = {
  serverExternalPackages: [
    "rehype-expressive-code",
    "@expressive-code/plugin-line-numbers",
  ],
  trailingSlash: true,
  output: "export",
};

export default config;
