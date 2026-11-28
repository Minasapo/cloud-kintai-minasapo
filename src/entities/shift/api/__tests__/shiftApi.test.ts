import { configureStore } from "@reduxjs/toolkit";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";

import { buildShiftRequestsFilter, shiftApi } from "../shiftApi";

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));

const mockGraphql = graphqlClient.graphql as jest.Mock;

const createTestStore = () =>
  configureStore({
    reducer: { [shiftApi.reducerPath]: shiftApi.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(shiftApi.middleware),
  });

const makeRequest = (overrides = {}) => ({
  __typename: "ShiftRequest" as const,
  id: "request-1",
  staffId: "staff-1",
  targetMonth: "2026-02",
  entries: [],
  comments: [],
  histories: [],
  updatedAt: "2026-02-01T00:00:00Z",
  updatedBy: "user-1",
  version: 1,
  ...overrides,
});

describe("shiftApi endpoints", () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });

  it("スタッフIDが空ならシフト一覧を問い合わせず空配列を返す", async () => {
    const result = await createTestStore().dispatch(
      shiftApi.endpoints.getShiftRequests.initiate({
        staffIds: [],
        targetMonth: "2026-02",
      }),
    );

    expect(result.data).toEqual([]);
    expect(mockGraphql).not.toHaveBeenCalled();
  });

  it("スタッフIDが複数の場合はORフィルターを作る", () => {
    expect(
      buildShiftRequestsFilter({
        staffIds: ["staff-1", "staff-2"],
        targetMonth: "2026-02",
      }),
    ).toEqual({
      targetMonth: { eq: "2026-02" },
      or: [{ staffId: { eq: "staff-1" } }, { staffId: { eq: "staff-2" } }],
    });
  });

  it("シフト一覧をページネーションして取得する", async () => {
    const first = makeRequest();
    const second = makeRequest({ id: "request-2", staffId: "staff-2" });
    mockGraphql
      .mockResolvedValueOnce({
        data: { listShiftRequests: { items: [first], nextToken: "next" } },
      })
      .mockResolvedValueOnce({
        data: { listShiftRequests: { items: [second], nextToken: null } },
      });

    const result = await createTestStore().dispatch(
      shiftApi.endpoints.getShiftRequests.initiate({
        staffIds: ["staff-1"],
        targetMonth: "2026-02",
      }),
    );

    expect(result.data).toEqual([first, second]);
  });

  it("単一スタッフのシフトを取得し、未登録ならnullを返す", async () => {
    mockGraphql.mockResolvedValueOnce({
      data: { shiftRequestsByStaffId: { items: [null] } },
    });

    const result = await createTestStore().dispatch(
      shiftApi.endpoints.getShiftRequest.initiate({
        staffId: "staff-1",
        targetMonth: "2026-02",
      }),
    );

    expect(result.data).toBeNull();
  });

  it("シフトセルを更新する", async () => {
    const updated = makeRequest();
    mockGraphql.mockResolvedValueOnce({
      data: { updateShiftRequest: updated },
    });

    const result = await createTestStore().dispatch(
      shiftApi.endpoints.updateShiftCell.initiate({
        input: { id: "request-1", targetMonth: "2026-02" },
      }),
    );

    expect(result.data).toEqual(updated);
  });

  it("バッチ更新で成功と失敗を個別に集計する", async () => {
    const updated = makeRequest();
    mockGraphql
      .mockResolvedValueOnce({ data: { updateShiftRequest: updated } })
      .mockRejectedValueOnce(new Error("network"));

    const result = await createTestStore().dispatch(
      shiftApi.endpoints.batchUpdateShiftCells.initiate({
        updates: [
          { input: { id: "request-1", targetMonth: "2026-02" } },
          { input: { id: "request-2", targetMonth: "2026-02" } },
        ],
      }),
    );

    expect(result.data).toEqual({
      updatedRequests: [updated],
      errors: [{ index: 1, message: "network" }],
    });
  });

  it("空のバッチ更新はGraphQLを呼ばず成功する", async () => {
    const result = await createTestStore().dispatch(
      shiftApi.endpoints.batchUpdateShiftCells.initiate({ updates: [] }),
    );

    expect(result.data).toEqual({ updatedRequests: [], errors: [] });
    expect(mockGraphql).not.toHaveBeenCalled();
  });
});
