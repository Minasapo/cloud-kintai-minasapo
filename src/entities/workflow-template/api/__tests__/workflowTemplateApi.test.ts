import { configureStore } from "@reduxjs/toolkit";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";

import { workflowTemplateApi } from "../workflowTemplateApi";

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));

const mockGraphql = graphqlClient.graphql as jest.Mock;
const createTestStore = () =>
  configureStore({
    reducer: { [workflowTemplateApi.reducerPath]: workflowTemplateApi.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(workflowTemplateApi.middleware),
  });

const makeTemplate = (overrides = {}) => ({
  __typename: "WorkflowTemplate" as const,
  id: "template-1",
  organizationId: "org-1",
  name: "申請テンプレート",
  createdAt: "2026-02-01T00:00:00Z",
  ...overrides,
});

describe("workflowTemplateApi endpoints", () => {
  beforeEach(() => jest.resetAllMocks());

  it("テンプレート一覧を取得して作成日時の降順に並べる", async () => {
    const older = makeTemplate({
      id: "template-1",
      createdAt: "2026-01-01T00:00:00Z",
    });
    const newer = makeTemplate({
      id: "template-2",
      createdAt: "2026-02-01T00:00:00Z",
    });
    mockGraphql.mockResolvedValueOnce({
      data: {
        listWorkflowTemplates: { items: [older, newer], nextToken: null },
      },
    });

    const result = await createTestStore().dispatch(
      workflowTemplateApi.endpoints.getWorkflowTemplates.initiate({
        organizationId: "org-1",
      }),
    );

    expect(result.data).toEqual([newer, older]);
  });

  it("テンプレートを作成する", async () => {
    const template = makeTemplate();
    mockGraphql.mockResolvedValueOnce({
      data: { createWorkflowTemplate: template },
    });

    const result = await createTestStore().dispatch(
      workflowTemplateApi.endpoints.createWorkflowTemplate.initiate({
        organizationId: "org-1",
        name: "申請テンプレート",
        title: "勤怠申請",
        content: "申請内容",
      }),
    );

    expect(result.data).toEqual(template);
  });

  it("更新結果がnullの場合はエラーを返す", async () => {
    mockGraphql.mockResolvedValueOnce({
      data: { updateWorkflowTemplate: null },
    });

    const result = await createTestStore().dispatch(
      workflowTemplateApi.endpoints.updateWorkflowTemplate.initiate({
        input: { id: "template-1", name: "更新後" },
      }),
    );

    expect(result.error).toMatchObject({
      message: "Failed to update workflow template",
    });
  });

  it("テンプレートを削除する", async () => {
    const template = makeTemplate();
    mockGraphql.mockResolvedValueOnce({
      data: { deleteWorkflowTemplate: template },
    });

    const result = await createTestStore().dispatch(
      workflowTemplateApi.endpoints.deleteWorkflowTemplate.initiate({
        id: template.id,
      }),
    );

    expect(result.data).toEqual(template);
  });
});
