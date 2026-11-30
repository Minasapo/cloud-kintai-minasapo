import { logOperationEvent } from "@entities/operation-log/model/canonicalOperationLog";
import { configureStore } from "@reduxjs/toolkit";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";

import { appConfigApi } from "../appConfigApi";

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));

jest.mock("@entities/operation-log/model/canonicalOperationLog", () => ({
  logOperationEvent: jest.fn().mockResolvedValue(undefined),
}));

const mockGraphql = graphqlClient.graphql as jest.Mock;
const mockLogOperationEvent = logOperationEvent as jest.Mock;
const mockGetConfiguredGraphQLAuthMode: jest.Mock<"apiKey" | "userPool", []> =
  jest.fn(() => "apiKey");

jest.mock("@shared/api/amplify/configAdapter", () => ({
  getConfiguredGraphQLAuthMode: () => mockGetConfiguredGraphQLAuthMode(),
}));

const createTestStore = () =>
  configureStore({
    reducer: { [appConfigApi.reducerPath]: appConfigApi.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(appConfigApi.middleware),
  });

const makeConfig = (overrides = {}) => ({
  __typename: "AppConfig" as const,
  id: "config-1",
  name: "default",
  value: "enabled",
  ...overrides,
});

describe("appConfigApi endpoints", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockLogOperationEvent.mockResolvedValue(undefined);
    mockGetConfiguredGraphQLAuthMode.mockReturnValue("apiKey");
  });

  describe("getAppConfig", () => {
    it("指定名の設定を取得する", async () => {
      const config = makeConfig();
      mockGraphql.mockResolvedValueOnce({
        data: { listAppConfigs: { items: [config], nextToken: null } },
      });

      const result = await createTestStore().dispatch(
        appConfigApi.endpoints.getAppConfig.initiate({ name: "default" }),
      );

      expect(result.data).toEqual(config);
      expect(mockGraphql).toHaveBeenCalledWith(
        expect.objectContaining({ authMode: "apiKey" }),
      );
    });

    it("Gen2 のデフォルト User Pool 認証を使う", async () => {
      mockGetConfiguredGraphQLAuthMode.mockReturnValue("userPool");
      mockGraphql.mockResolvedValueOnce({
        data: { listAppConfigs: { items: [makeConfig()], nextToken: null } },
      });

      await createTestStore().dispatch(
        appConfigApi.endpoints.getAppConfig.initiate({ name: "default" }),
      );

      expect(mockGraphql).toHaveBeenCalledWith(
        expect.objectContaining({ authMode: "userPool" }),
      );
    });

    it("設定がない場合はnullを返す", async () => {
      mockGraphql.mockResolvedValueOnce({
        data: { listAppConfigs: { items: [null], nextToken: null } },
      });

      const result = await createTestStore().dispatch(
        appConfigApi.endpoints.getAppConfig.initiate(),
      );

      expect(result.data).toBeNull();
    });

    it("設定が複数ある場合はエラーを返す", async () => {
      mockGraphql.mockResolvedValueOnce({
        data: {
          listAppConfigs: {
            items: [makeConfig(), makeConfig({ id: "config-2" })],
            nextToken: null,
          },
        },
      });

      const result = await createTestStore().dispatch(
        appConfigApi.endpoints.getAppConfig.initiate(),
      );

      expect(result.error).toMatchObject({
        message: "Multiple app configs found",
      });
    });
  });

  describe("createAppConfig", () => {
    it("設定を作成し操作ログを記録する", async () => {
      mockGetConfiguredGraphQLAuthMode.mockReturnValue("userPool");
      const config = makeConfig();
      mockGraphql.mockResolvedValueOnce({ data: { createAppConfig: config } });

      const result = await createTestStore().dispatch(
        appConfigApi.endpoints.createAppConfig.initiate({
          name: "default",
          officeMode: true,
        }),
      );

      expect(result.data).toEqual(config);
      expect(mockGraphql).toHaveBeenCalledWith(
        expect.objectContaining({ authMode: "userPool" }),
      );
      expect(mockLogOperationEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "app_config.create",
          resourceId: config.id,
        }),
      );
    });

    it("作成結果がnullの場合はエラーを返す", async () => {
      mockGraphql.mockResolvedValueOnce({ data: { createAppConfig: null } });

      const result = await createTestStore().dispatch(
        appConfigApi.endpoints.createAppConfig.initiate({
          name: "default",
          officeMode: true,
        }),
      );

      expect(result.error).toMatchObject({
        message: "Failed to create app config",
      });
      expect(mockLogOperationEvent).not.toHaveBeenCalled();
    });
  });

  describe("updateAppConfig", () => {
    it("現在値を取得して設定を更新し操作ログを記録する", async () => {
      mockGetConfiguredGraphQLAuthMode.mockReturnValue("userPool");
      const current = makeConfig({ value: "old" });
      const updated = makeConfig({ value: "new" });
      mockGraphql
        .mockResolvedValueOnce({
          data: { listAppConfigs: { items: [current] } },
        })
        .mockResolvedValueOnce({ data: { updateAppConfig: updated } });

      const result = await createTestStore().dispatch(
        appConfigApi.endpoints.updateAppConfig.initiate({
          input: { id: "config-1", name: "default", officeMode: true },
        }),
      );

      expect(result.data).toEqual(updated);
      expect(mockGraphql).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({ authMode: "userPool" }),
      );
      expect(mockGraphql).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({ authMode: "userPool" }),
      );
      expect(mockLogOperationEvent).toHaveBeenCalledWith(
        expect.objectContaining({
          action: "app_config.update",
          before: current,
          after: updated,
        }),
      );
    });

    it("現在値の取得に失敗した場合は更新せずエラーを返す", async () => {
      mockGraphql.mockRejectedValueOnce(new Error("lookup failed"));

      const result = await createTestStore().dispatch(
        appConfigApi.endpoints.updateAppConfig.initiate({
          input: { id: "config-1", name: "default", officeMode: true },
        }),
      );

      expect(result.error).toBeDefined();
      expect(mockGraphql).toHaveBeenCalledTimes(1);
    });
  });
});
