import { useAppDispatchV2 } from "@app/hooks";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";
import { pushNotification } from "@shared/lib/store/notificationSlice";
import { act, renderHook, waitFor } from "@testing-library/react";

import { useShiftPlanFetching } from "../useShiftPlanFetching";

jest.mock("@app/hooks", () => ({ useAppDispatchV2: jest.fn() }));
jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));
jest.mock("@shared/api/graphql/documents/queries", () => ({
  shiftPlanYearByTargetYear: "shiftPlanYearByTargetYear",
}));
jest.mock("@shared/lib/store/notificationSlice", () => ({
  pushNotification: jest.fn((payload: unknown) => ({
    type: "notification/push",
    payload,
  })),
}));

const dispatch = jest.fn();

describe("useShiftPlanFetching", () => {
  const setYearlyPlans = jest.fn();
  const setSavedYearlyPlans = jest.fn();
  const setYearRecordIds = jest.fn();

  beforeEach(() => {
    jest.resetAllMocks();
    (useAppDispatchV2 as jest.Mock).mockReturnValue(dispatch);
  });

  it("レコード取得に成功した場合、計画とレコードメタデータを設定すること", async () => {
    (graphqlClient.graphql as jest.Mock).mockResolvedValue({
      data: {
        shiftPlanYearByTargetYear: {
          items: [
            {
              id: "plan-id",
              targetYear: 2026,
              version: 3,
              updatedAt: "2026-01-02T00:00:00Z",
              plans: [
                {
                  month: 1,
                  editStart: "2026-01-05",
                  editEnd: "2026-01-20",
                  enabled: false,
                  dailyCapacities: [4, null],
                },
              ],
            },
          ],
        },
      },
    });

    const { result } = renderHook(() =>
      useShiftPlanFetching({
        selectedYear: 2026,
        setYearlyPlans,
        setSavedYearlyPlans,
        setYearRecordIds,
      }),
    );

    await waitFor(() => expect(result.current.isFetchingYear).toBe(false));
    expect(setYearlyPlans).toHaveBeenCalledWith(expect.any(Function));
    expect(setSavedYearlyPlans).toHaveBeenCalledWith(expect.any(Function));
    expect(setYearRecordIds).toHaveBeenCalledWith(expect.any(Function));

    const rows = setYearlyPlans.mock.calls[0][0]({})[2026];
    expect(rows[0]).toMatchObject({
      month: 1,
      editStart: "2026-01-05",
      editEnd: "2026-01-20",
      enabled: false,
      dailyCapacity: expect.arrayContaining(["4", ""]),
    });
    expect(rows).toHaveLength(12);
    expect(setYearRecordIds.mock.calls[0][0]({})[2026]).toEqual({
      id: "plan-id",
      version: 3,
      updatedAt: "2026-01-02T00:00:00Z",
    });
  });

  it("空の取得結果の場合、既存のレコードメタデータを削除すること", async () => {
    (graphqlClient.graphql as jest.Mock).mockResolvedValue({
      data: { shiftPlanYearByTargetYear: { items: [] } },
    });

    renderHook(() =>
      useShiftPlanFetching({
        selectedYear: 2026,
        setYearlyPlans,
        setSavedYearlyPlans,
        setYearRecordIds,
      }),
    );

    await waitFor(() => expect(setYearRecordIds).toHaveBeenCalled());
    expect(setYearRecordIds.mock.calls[0][0]({ 2026: { id: "old" } })).toEqual(
      {},
    );
    expect(setYearlyPlans).not.toHaveBeenCalled();
  });

  it("GraphQLエラーの場合、エラー通知を表示して保存状態を変更しないこと", async () => {
    (graphqlClient.graphql as jest.Mock).mockResolvedValue({
      data: null,
      errors: [{ message: "Forbidden" }],
    });

    const { result } = renderHook(() =>
      useShiftPlanFetching({
        selectedYear: 2026,
        setYearlyPlans,
        setSavedYearlyPlans,
        setYearRecordIds,
      }),
    );

    await waitFor(() => expect(result.current.isFetchingYear).toBe(false));
    expect(pushNotification).toHaveBeenCalledWith(
      expect.objectContaining({ tone: "error" }),
    );
    expect(dispatch).toHaveBeenCalled();
    expect(setYearlyPlans).not.toHaveBeenCalled();
  });

  it("アンマウント後に取得が完了しても状態更新や通知を行わないこと", async () => {
    let resolveRequest!: (value: unknown) => void;
    (graphqlClient.graphql as jest.Mock).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve;
      }),
    );
    const { unmount } = renderHook(() =>
      useShiftPlanFetching({
        selectedYear: 2026,
        setYearlyPlans,
        setSavedYearlyPlans,
        setYearRecordIds,
      }),
    );

    unmount();
    await act(async () => {
      resolveRequest({
        data: {
          shiftPlanYearByTargetYear: {
            items: [{ id: "id", version: 1, updatedAt: "now", plans: [] }],
          },
        },
      });
      await Promise.resolve();
    });
    expect(setYearlyPlans).not.toHaveBeenCalled();
    expect(dispatch).not.toHaveBeenCalled();
  });
});
