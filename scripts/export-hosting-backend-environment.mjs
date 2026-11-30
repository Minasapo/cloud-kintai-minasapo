import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

// Variables the Gen 2 backend reads at synth time from the Amplify Hosting build environment.
export const hostingBackendEnvironmentKeys = Object.freeze([
  "MAIL_ADDITIONAL_ALLOWED_RECIPIENTS",
  "VITE_ADMIN_AUDIT_MAIL_ADDRESS",
  "VITE_ADMIN_NOTIFICATION_EMAILS",
]);

function readEnvironmentVariables(runCommand, args) {
  const output = runCommand("aws", [...args, "--output", "json"], { encoding: "utf8" }).trim();
  const variables = output === "" || output === "null" ? {} : JSON.parse(output);
  if (typeof variables !== "object" || variables === null || Array.isArray(variables)) {
    throw new Error("Amplify Hosting returned invalid environment variables");
  }
  return variables;
}

export function exportHostingBackendEnvironment({
  environment = process.env,
  runCommand = execFileSync,
  appendEnvironmentFile = appendFileSync,
  log = console.log,
} = {}) {
  const {
    AWS_APP_ID: appId,
    AWS_BRANCH: branch,
    AWS_REGION: region,
    GITHUB_ACTIONS: githubActions,
    GITHUB_ENV: githubEnvironmentFile,
  } = environment;
  if (!appId || !branch || !region || githubActions !== "true" || !githubEnvironmentFile) {
    throw new Error(
      "AWS_APP_ID, AWS_BRANCH, AWS_REGION and a GitHub Actions GITHUB_ENV are required to export the Hosting backend environment",
    );
  }
  const appVariables = readEnvironmentVariables(runCommand, [
    "amplify", "get-app", "--app-id", appId, "--region", region,
    "--query", "app.environmentVariables",
  ]);
  const branchVariables = readEnvironmentVariables(runCommand, [
    "amplify", "get-branch", "--app-id", appId, "--branch-name", branch, "--region", region,
    "--query", "branch.environmentVariables",
  ]);
  // Hosting applies branch variables over app variables; the backend synth must see the same values.
  const effectiveVariables = { ...appVariables, ...branchVariables };
  const exports = hostingBackendEnvironmentKeys.map((key) => {
    const value = effectiveVariables[key] ?? "";
    if (typeof value !== "string" || /[\r\n]/.test(value)) {
      throw new Error(`${key} must be a single-line string`);
    }
    return { key, value, recipients: value.split(",").map((recipient) => recipient.trim()).filter(Boolean) };
  });
  // Mask the values before any later step can print them; this step logs counts only.
  for (const { value, recipients } of exports) {
    for (const maskedValue of new Set([value.trim(), ...recipients])) {
      if (maskedValue) log(`::add-mask::${maskedValue}`);
    }
  }
  appendEnvironmentFile(
    githubEnvironmentFile,
    `${exports.map(({ key, value }) => `${key}=${value}`).join("\n")}\n`,
  );
  for (const { key, recipients } of exports) {
    log(`${key}: ${recipients.length} recipient(s)`);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  exportHostingBackendEnvironment();
}
