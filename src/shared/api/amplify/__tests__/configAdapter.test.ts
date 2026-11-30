import legacyConfig from "@/aws-exports";

import {
  AmplifyConfiguration,
  resolveAmplifyConfiguration,
  resolveGraphQLAuthMode,
} from "../configAdapter";

jest.mock("@/aws-exports", () => ({
  __esModule: true,
  default: {
    aws_project_region: "legacy-region",
  },
}));

describe("resolveAmplifyConfiguration", () => {
  it("設定を省略した場合、既存のGen 1設定を返すこと", () => {
    expect(resolveAmplifyConfiguration()).toBe(legacyConfig);
  });

  it("設定を明示した場合、その設定を返すこと", () => {
    const suppliedConfiguration = {
      aws_project_region: "test-region",
    } satisfies AmplifyConfiguration;

    expect(resolveAmplifyConfiguration(suppliedConfiguration)).toBe(
      suppliedConfiguration,
    );
  });
});

describe("resolveGraphQLAuthMode", () => {
  it.each(["apiKey", "userPool"] as const)(
    "%s のデフォルト認証モードを返すこと",
    (defaultAuthMode) => {
      expect(resolveGraphQLAuthMode({
        API: { GraphQL: { defaultAuthMode } },
      })).toBe(defaultAuthMode);
    },
  );

  it("認証モードが設定されていない場合はエラーを投げること", () => {
    expect(() => resolveGraphQLAuthMode({})).toThrow(
      "Amplify GraphQL default auth mode is not configured",
    );
  });
});
