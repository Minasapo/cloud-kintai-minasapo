import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { getAmplifyFrontendSource, getAmplifyMigrationEnvironment } from "./amplify-migration-environment.mjs";
import { createGen2FrontendConfig } from "./gen2-validation-config.mjs";
import { generateLegacyAmplifyConfig } from "./generate-legacy-amplify-config.mjs";

export async function generateFrontendAmplifyConfig({
  projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), ".."),
  environment = process.env,
  runCommand = execFileSync,
  generateLegacy = generateLegacyAmplifyConfig,
} = {}) {
  const { AWS_APP_ID: appId, AWS_BRANCH: branch, AWS_REGION: region } = environment;
  if (!appId || !branch || !region) {
    throw new Error("AWS_APP_ID, AWS_BRANCH and AWS_REGION are required to generate frontend configuration");
  }
  if (getAmplifyFrontendSource(getAmplifyMigrationEnvironment(branch, environment)) === "gen1") {
    await generateLegacy({ projectRoot, environment, runCommand });
    return;
  }

  const directory = join(projectRoot, ".amplify", "gen2-frontend");
  mkdirSync(directory, { recursive: true });
  runCommand("npx", [
    "--no-install", "ampx", "generate", "outputs",
    "--app-id", appId, "--branch", branch,
    "--format", "json", "--outputs-version", "1.4", "--out-dir", directory,
  ], {
    cwd: projectRoot,
    stdio: "inherit",
    env: { ...process.env, ...environment, AWS_REGION: region },
  });
  const outputs = JSON.parse(readFileSync(join(directory, "amplify_outputs.json"), "utf8"));
  const config = createGen2FrontendConfig(outputs, { branch, region, environment });
  writeFileSync(join(directory, "config.mjs"), `export default ${JSON.stringify(config)};\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await generateFrontendAmplifyConfig();
}
