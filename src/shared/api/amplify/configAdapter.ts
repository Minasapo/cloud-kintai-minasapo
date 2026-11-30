import type { GraphQLAuthMode } from "@aws-amplify/core/internals/utils";
import { Amplify } from "aws-amplify";

import legacyConfig from "@/aws-exports";

export type AmplifyConfiguration = Parameters<
  (typeof import("aws-amplify").Amplify)["configure"]
>[0];

export const resolveGraphQLAuthMode = (configuration: {
  API?: { GraphQL?: { defaultAuthMode?: GraphQLAuthMode } };
}): GraphQLAuthMode => {
  const authMode = configuration.API?.GraphQL?.defaultAuthMode;
  if (!authMode) {
    throw new Error("Amplify GraphQL default auth mode is not configured");
  }
  return authMode;
};

export const getConfiguredGraphQLAuthMode = () =>
  resolveGraphQLAuthMode(Amplify.getConfig());

export const resolveAmplifyConfiguration = (
  configuration: AmplifyConfiguration = legacyConfig as AmplifyConfiguration,
): AmplifyConfiguration => configuration;
