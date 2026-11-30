import { configureStore } from "@reduxjs/toolkit";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";
import { WorkflowStatus } from "@shared/api/graphql/types";

import { workflowApi } from "../workflowApi";

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));

const mockGraphql = graphqlClient.graphql as jest.Mock;

const createTestStore = () =>
  configureStore({
    reducer: { [workflowApi.reducerPath]: workflowApi.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(workflowApi.middleware),
  });

const makeWorkflow = (overrides = {}) => ({
  __typename: "Workflow" as const,
  id: "workflow-1",
  type: "attendance",
  status: "pending",
  applicantId: "staff-1",
  ...overrides,
});

describe("workflowApi endpoints", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("ID指定でworkflowを取得する", async () => {
    const workflow = makeWorkflow();
    mockGraphql.mockResolvedValueOnce({ data: { getWorkflow: workflow } });

    const result = await createTestStore().dispatch(
      workflowApi.endpoints.getWorkflow.initiate("workflow-1"),
    );

    expect(result.data).toEqual(workflow);
  });

  it("workflow一覧をページネーションして取得する", async () => {
    const first = makeWorkflow();
    const second = makeWorkflow({ id: "workflow-2" });
    mockGraphql
      .mockResolvedValueOnce({
        data: { listWorkflows: { items: [first], nextToken: "next" } },
      })
      .mockResolvedValueOnce({
        data: { listWorkflows: { items: [second], nextToken: null } },
      });

    const result = await createTestStore().dispatch(
      workflowApi.endpoints.getWorkflows.initiate(),
    );

    expect(result.data).toEqual([first, second]);
  });

  it("workflowを作成する", async () => {
    const workflow = makeWorkflow();
    mockGraphql.mockResolvedValueOnce({ data: { createWorkflow: workflow } });

    const result = await createTestStore().dispatch(
      workflowApi.endpoints.createWorkflow.initiate({
        staffId: "staff-1",
        status: WorkflowStatus.PENDING,
      }),
    );

    expect(result.data).toEqual(workflow);
  });

  it("更新結果がnullの場合はエラーを返す", async () => {
    mockGraphql.mockResolvedValueOnce({ data: { updateWorkflow: null } });

    const result = await createTestStore().dispatch(
      workflowApi.endpoints.updateWorkflow.initiate({
        input: { id: "workflow-1", status: WorkflowStatus.APPROVED },
      }),
    );

    expect(result.error).toMatchObject({
      message: "Failed to update workflow",
    });
  });

  it("workflowを削除する", async () => {
    const workflow = makeWorkflow();
    mockGraphql.mockResolvedValueOnce({ data: { deleteWorkflow: workflow } });

    const result = await createTestStore().dispatch(
      workflowApi.endpoints.deleteWorkflow.initiate({ id: workflow.id }),
    );

    expect(result.data).toEqual(workflow);
  });

  it("GraphQLエラー時はエラーを返す", async () => {
    mockGraphql.mockRejectedValueOnce(new Error("network"));

    const result = await createTestStore().dispatch(
      workflowApi.endpoints.getWorkflow.initiate("workflow-1"),
    );

    expect(result.error).toBeDefined();
  });
});
