import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";

async function resolveAwsCredentials(region) {
  // Reuse the installed SDK's credential chain without making a DynamoDB request.
  const client = new DynamoDBClient({ region });
  try {
    return await client.config.credentials();
  } finally {
    client.destroy();
  }
}

export async function generateLegacyAmplifyConfig({
  projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), ".."),
  environment = process.env,
  runCommand = execFileSync,
  resolveCredentials = resolveAwsCredentials,
} = {}) {
  const { AWS_APP_ID: appId, AWS_BRANCH: branch, AWS_REGION: region } = environment;
  if (!appId || !branch || !region) {
    throw new Error("AWS_APP_ID, AWS_BRANCH and AWS_REGION are required to resolve the Gen 1 environment");
  }
  const backendArn = runCommand("aws", [
    "amplify", "get-branch", "--app-id", appId, "--branch-name", branch,
    "--region", region, "--query", "branch.backendEnvironmentArn", "--output", "text",
  ], { encoding: "utf8" }).trim();
  const match = /^arn:aws:amplify:([^:]+):\d{12}:apps\/([^/]+)\/backendenvironments\/([^/]+)$/.exec(backendArn);
  if (!match || match[1] !== region || match[2] !== appId) {
    throw new Error("Hosting branch must be associated with a Gen 1 backend in the same app and region");
  }
  const envName = match[3];
  // Pass resolved credentials in the environment, never in CLI arguments or logs.
  const credentials = await resolveCredentials(region);
  if (!credentials.accessKeyId || !credentials.secretAccessKey) {
    throw new Error("AWS SDK did not return credentials for the Gen 1 configuration pull");
  }
  const workspace = mkdtempSync(join(tmpdir(), "garaku-gen1-config-"));
  try {
    runCommand("amplify", [
      "pull", "--appId", appId, "--envName", envName,
      "--frontend", JSON.stringify({
        frontend: "javascript",
        framework: "react",
        config: {
          SourceDir: "src",
          DistributionDir: "build",
          BuildCommand: "npm run build",
          StartCommand: "npm start",
        },
      }),
      "--providers", JSON.stringify({ awscloudformation: { configLevel: "general" } }),
      "--yes",
    ], {
      cwd: workspace,
      stdio: "inherit",
      env: {
        ...process.env,
        ...environment,
        AWS_ACCESS_KEY_ID: credentials.accessKeyId,
        AWS_SECRET_ACCESS_KEY: credentials.secretAccessKey,
        AWS_SESSION_TOKEN: credentials.sessionToken ?? "",
        AWS_PROFILE: undefined,
        AWS_DEFAULT_PROFILE: undefined,
        AWS_DEFAULT_REGION: region,
      },
    });
    mkdirSync(join(projectRoot, "src"), { recursive: true });
    copyFileSync(join(workspace, "src", "aws-exports.js"), join(projectRoot, "src", "aws-exports.js"));
  } finally {
    rmSync(workspace, { recursive: true, force: true });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await generateLegacyAmplifyConfig();
}
