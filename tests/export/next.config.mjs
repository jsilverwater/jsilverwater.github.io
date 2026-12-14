import path from "node:path";

const config = {
  output: "export",
  trailingSlash: true,
  turbopack: { root: path.resolve(import.meta.dirname, "../..") },
  serverExternalPackages: [
    "rehype-expressive-code",
    "@expressive-code/plugin-line-numbers",
  ],
};

export default config;
