import { configureStore } from "@reduxjs/toolkit";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";

import { attendanceStatisticsApi } from "../attendanceStatisticsApi";

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));

const mockGraphql = graphqlClient.graphql as jest.Mock;
const createTestStore = () =>
  configureStore({
    reducer: {
      [attendanceStatisticsApi.reducerPath]: attendanceStatisticsApi.reducer,
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(attendanceStatisticsApi.middleware),
  });

describe("attendanceStatisticsApi endpoints", () => {
  beforeEach(() => jest.resetAllMocks());

  it("スタッフと年度の統計スナップショットを取得する", async () => {
    const snapshot = { id: "snapshot-1", staffId: "staff-1", year: 2026 };
    mockGraphql.mockResolvedValueOnce({
      data: { attendanceStatisticsByStaffIdYear: { items: [null, snapshot] } },
    });

    const result = await createTestStore().dispatch(
      attendanceStatisticsApi.endpoints.getAttendanceStatisticsSnapshot.initiate(
        { staffId: "staff-1", year: 2026 },
      ),
    );

    expect(result.data).toEqual(snapshot);
  });

  it("スナップショットがない場合はnullを返す", async () => {
    mockGraphql.mockResolvedValueOnce({
      data: { attendanceStatisticsByStaffIdYear: null },
    });

    const result = await createTestStore().dispatch(
      attendanceStatisticsApi.endpoints.getAttendanceStatisticsSnapshot.initiate(
        { staffId: "staff-1", year: 2026 },
      ),
    );

    expect(result.data).toBeNull();
  });

  it("GraphQLエラー時はエラーを返す", async () => {
    mockGraphql.mockRejectedValueOnce(new Error("network"));

    const result = await createTestStore().dispatch(
      attendanceStatisticsApi.endpoints.getAttendanceStatisticsSnapshot.initiate(
        { staffId: "staff-1", year: 2026 },
      ),
    );

    expect(result.error).toBeDefined();
  });
});
