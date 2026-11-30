import { parseAmplifyConfig } from "aws-amplify/utils";

import { getDeploymentProfile } from "./amplify-migration-environment.mjs";

export function createGen2ValidationConfig(outputs) {
  const api = outputs?.custom?.API?.AdminQueries;
  if (!outputs?.auth?.user_pool_id || !outputs.auth.user_pool_client_id ||
      !outputs.auth.identity_pool_id || !outputs.data?.url || !outputs.storage?.bucket_name) {
    throw new Error("Gen 2 validation requires auth, data and storage outputs");
  }
  if (!api?.endpoint || !api.region || api.apiName !== "AdminQueries") {
    throw new Error("Gen 2 validation requires the AdminQueries REST output");
  }
  const endpoint = new URL(api.endpoint);
  if (endpoint.protocol !== "https:") {
    throw new Error("AdminQueries must use an HTTPS endpoint");
  }
  const config = parseAmplifyConfig(outputs);
  return {
    ...config,
    API: {
      ...config.API,
      REST: {
        AdminQueries: {
          endpoint: api.endpoint,
          region: api.region,
        },
      },
    },
  };
}

export function createGen2FrontendConfig(outputs, { branch, region, environment }) {
  if (!branch || !region) {
    throw new Error("Gen 2 frontend requires AWS_BRANCH and AWS_REGION");
  }
  if (outputs?.version !== "1.4") {
    throw new Error("Gen 2 frontend requires outputs version 1.4");
  }
  const config = createGen2ValidationConfig(outputs);
  const api = outputs.custom.API.AdminQueries;
  if ([outputs.auth.aws_region, outputs.data.aws_region, outputs.storage.aws_region, api.region]
    .some((value) => value !== region)) {
    throw new Error("Gen 2 frontend outputs must match the Hosting AWS_REGION");
  }
  const expected = getDeploymentProfile(branch, environment).frontendResources;
  if (!expected) return config;

  const migration = outputs.custom.migration;
  if (region !== expected.region ||
      migration?.branch !== branch || migration.accountId !== expected.accountId ||
      migration.region !== region || migration.resourcePhase !== "post-refactor") {
    throw new Error("Migrated frontend requires outputs from the post-refactor deployment of this branch");
  }
  for (const [actual, required, label] of [
    [outputs.auth.user_pool_id, expected.userPoolId, "User Pool"],
    [outputs.auth.user_pool_client_id, expected.userPoolClientId, "Web Client"],
    [outputs.auth.identity_pool_id, expected.identityPoolId, "Identity Pool"],
    [outputs.storage.bucket_name, expected.storageBucketName, "S3 bucket"],
  ]) {
    if (actual !== required) throw new Error(`Migrated frontend must preserve the existing ${label}`);
  }
  if (outputs.auth.unauthenticated_identities_enabled !== false) {
    throw new Error("Migrated frontend must disable unauthenticated identities");
  }
  if (outputs.storage.buckets?.some((bucket) =>
    bucket.bucket_name !== expected.storageBucketName || bucket.aws_region !== region)) {
    throw new Error("Migrated frontend named buckets must match the existing S3 bucket");
  }
  const graphql = new URL(outputs.data.url);
  const rest = new URL(api.endpoint);
  for (const [endpoint, service, pathname] of [
    [graphql, "appsync-api", "/graphql"],
    [rest, "execute-api", "/prod"],
  ]) {
    if (endpoint.protocol !== "https:" || endpoint.port || endpoint.username || endpoint.password ||
        endpoint.search || endpoint.hash || endpoint.pathname !== pathname ||
        !/^[a-z0-9]+$/.test(endpoint.hostname.split(".")[0]) ||
        endpoint.hostname.split(".").slice(1).join(".") !== `${service}.${region}.amazonaws.com`) {
      throw new Error("Migrated frontend requires regional AWS GraphQL and REST endpoints");
    }
  }
  if (graphql.href === expected.legacyGraphqlEndpoint ||
      rest.hostname.split(".")[0] === expected.legacyRestApiId ||
      migration.graphqlEndpoint !== outputs.data.url ||
      migration.adminQueriesEndpoint !== api.endpoint) {
    throw new Error("Migrated frontend must use the new APIs referenced by this deployment");
  }
  return config;
}
