import { readFileSync } from "node:fs";

import react from "@vitejs/plugin-react";
import path from "path";
import { defineConfig } from "vite";
import checker from "vite-plugin-checker";
import tsconfigPaths from "vite-tsconfig-paths";
import { parse } from "yaml";

import { getAmplifyFrontendSource, getAmplifyMigrationEnvironment } from "./scripts/amplify-migration-environment.mjs";
import { createGen2FrontendConfig } from "./scripts/gen2-validation-config.mjs";

const yamlModulePlugin = () => ({
  name: "yaml-module",
  transform(source: string, id: string) {
    if (!id.endsWith(".yaml") && !id.endsWith(".yml")) return null;

    return {
      code: `export default ${JSON.stringify(parse(source))};`,
      map: null,
    };
  },
});

const chunkMatchers = [
  {
    name: "vendor-react",
    test: /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler|history|@remix-run)\//,
  },
  {
    name: "vendor-mui-core",
    test: /node_modules\/@mui\/(?:material|system|base|styled-engine|utils)\/|node_modules\/@emotion\//,
  },
  {
    name: "vendor-mui-x",
    test: /node_modules\/@mui\/x-/,
  },
  {
    name: "vendor-aws-amplify",
    test: /node_modules\/(aws-amplify|@aws-amplify|amazon-cognito-identity-js|@aws-crypto)/,
  },
  {
    name: "vendor-aws-sdk",
    test: /node_modules\/@aws-sdk\//,
  },
  {
    name: "vendor-state",
    test: /node_modules\/(?:@reduxjs|redux|react-redux|xstate|immer|reselect)/,
  },
  {
    name: "vendor-forms",
    test: /node_modules\/(react-hook-form|zod)/,
  },
  {
    name: "vendor-visualization",
    test: /node_modules\/(?:d3-|qrcode|notistack)/,
  },
  {
    name: "vendor-aws-ui",
    test: /node_modules\/@aws-amplify\/ui-/,
  },
];

const awsAmplifyChunkName = (id: string) => {
  const scopedMatch = id.match(/node_modules\/@aws-amplify\/([^/]+)/);
  if (scopedMatch) {
    const packageName = scopedMatch[1];
    return `vendor-aws-amplify-${packageName}`;
  }
  if (id.includes("node_modules/aws-amplify/")) {
    return "vendor-aws-amplify-core";
  }
  return undefined;
};

const manualChunks = (id: string) => {
  if (!id.includes("node_modules")) return undefined;
  const awsChunk = awsAmplifyChunkName(id);
  if (awsChunk) return awsChunk;
  const matched = chunkMatchers.find((matcher) => matcher.test.test(id));
  if (matched) return matched.name;
  return "vendor-misc";
};

const shouldUseManualChunks = process.env.ENABLE_MANUAL_CHUNKS === "true";
const checkerOverlayEnabled = process.env.VITE_CHECKER_OVERLAY !== "false";
// Rollout plan: docs/REACT_COMPILER_REINTRODUCTION_PLAN.md
const shouldEnableReactCompiler =
  process.env.VITE_ENABLE_REACT_COMPILER === "true";
const useGen2Frontend =
  getAmplifyFrontendSource(getAmplifyMigrationEnvironment(process.env.AWS_BRANCH)) === "gen2";
const gen2ConfigPath = path.resolve(__dirname, ".amplify/gen2-frontend/config.mjs");

export default defineConfig({
  server: {
    host: true,
    open: true,
  },
  resolve: {
    alias: [
      ...(useGen2Frontend ? [{
        find: /^@\/aws-exports$/,
        replacement: gen2ConfigPath,
      }] : []),
      { find: "@", replacement: path.resolve(__dirname, "./src/") },
      { find: "src", replacement: path.resolve(__dirname, "./src/") },
    ],
  },
  build: {
    outDir: "build",
    target: "es2023",
    rollupOptions: {
      output: {
        manualChunks: shouldUseManualChunks ? manualChunks : undefined,
      },
    },
  },
  plugins: [
    ...(useGen2Frontend ? [{
      name: "verified-gen2-frontend-config",
      load(id: string) {
        if (id !== gen2ConfigPath) return null;
        const outputs = JSON.parse(readFileSync(
          path.resolve(__dirname, ".amplify/gen2-frontend/amplify_outputs.json"), "utf8",
        ));
        const config = createGen2FrontendConfig(outputs, {
          branch: process.env.AWS_BRANCH, region: process.env.AWS_REGION,
        });
        return `export default ${JSON.stringify(config)};`;
      },
    }] : []),
    yamlModulePlugin(),
    react(
      shouldEnableReactCompiler
        ? {
            babel: {
              babelrc: false,
              configFile: false,
              plugins: [
                [
                  "babel-plugin-react-compiler",
                  {
                    compilationMode: "annotation",
                  },
                ],
              ],
            },
          }
        : {},
    ),
    tsconfigPaths(),
    checker({
      typescript: true,
      overlay: checkerOverlayEnabled,
    }),
  ],
  assetsInclude: ["**/*.csv", "**/*.png"],
  define: {
    global: "window",
  },
});
