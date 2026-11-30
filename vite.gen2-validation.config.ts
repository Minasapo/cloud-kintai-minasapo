import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { defineConfig, mergeConfig } from "vite";

import { createGen2ValidationConfig } from "./scripts/gen2-validation-config.mjs";
import baseConfig from "./vite.config";

export default defineConfig(({ command, isPreview }) => {
  if (command !== "serve" || isPreview) {
    throw new Error("Gen 2 validation configuration is for local development only");
  }
  const outputs = JSON.parse(
    readFileSync(
      fileURLToPath(new URL("./.amplify/gen2-validation/amplify_outputs.json", import.meta.url)),
      "utf8",
    ),
  );
  const config = createGen2ValidationConfig(outputs);
  const virtualModule = "virtual:gen2-validation-config";
  const resolvedModule = `\0${virtualModule}`;

  return mergeConfig(baseConfig, {
    server: {
      host: "127.0.0.1",
      port: 5174,
      strictPort: true,
      open: false,
    },
    resolve: {
      alias: [{ find: /^@\/aws-exports$/, replacement: virtualModule }],
    },
    plugins: [{
      name: "gen2-validation-config",
      resolveId(id) {
        if (id === virtualModule) return resolvedModule;
      },
      load(id) {
        if (id === resolvedModule) {
          return `export default ${JSON.stringify(config)};`;
        }
      },
    }],
  });
});
