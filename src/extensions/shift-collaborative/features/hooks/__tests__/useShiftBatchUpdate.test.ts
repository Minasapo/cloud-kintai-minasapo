import { act, renderHook } from "@testing-library/react";

import type {
  ShiftDataMap,
  ShiftRequestData,
} from "../../types/collaborative.types";
import { useShiftBatchUpdate } from "../useShiftBatchUpdate";

const mockBatchUpdateShiftCells = jest.fn();
const mockCreateShiftRequest = jest.fn();

jest.mock("@entities/shift/api/shiftApi", () => ({
  useBatchUpdateShiftCellsMutation: () => [mockBatchUpdateShiftCells],
  useCreateShiftRequestMutation: () => [mockCreateShiftRequest],
}));

jest.mock("@shared/lib/logger", () => ({
  createLogger: () => ({ error: jest.fn() }),
}));

jest.mock("../../lib/shiftTransformers", () => ({
  applyShiftCellUpdateToMap: ({
    shiftDataMap,
    update,
  }: {
    shiftDataMap: ShiftDataMap;
    update: { staffId: string; date: string };
  }) => {
    const nextMap = new Map(shiftDataMap);
    const staffData = new Map(nextMap.get(update.staffId) ?? new Map());
    staffData.set(update.date, { state: "work", isLocked: false });
    nextMap.set(update.staffId, staffData);
    return nextMap;
  },
  buildShiftRequestEntries: jest.fn(() => []),
  normalizeShiftRequest: (request: ShiftRequestData) => request,
  transformShiftCellUpdateToGraphQLInput: jest.fn(
    ({ shiftRequest }: { shiftRequest: ShiftRequestData }) => ({
      input: { id: shiftRequest.id },
    }),
  ),
}));

const request: ShiftRequestData = {
  id: "request-1",
  staffId: "staff-1",
  targetMonth: "2026-02",
  entries: [],
  version: 1,
};

function createProps(
  overrides: Partial<Parameters<typeof useShiftBatchUpdate>[0]> = {},
) {
  const shiftDataMap: ShiftDataMap = new Map([
    ["staff-1", new Map([["01", { state: "empty", isLocked: false }]])],
  ]);

  return {
    targetMonth: "2026-02",
    currentUserId: "user-1",
    shiftDataMap,
    setShiftDataMap: jest.fn(),
    shiftRequestsRef: { current: new Map([["staff-1", request]]) },
    pendingChangesRef: { current: new Map() },
    setConnectionState: jest.fn(),
    updateShiftRequestState: jest.fn(),
    onSaveStartedRef: { current: jest.fn() },
    onSaveCompletedRef: { current: jest.fn() },
    onSaveFailedRef: { current: jest.fn() },
    onPersistCompletedRef: { current: jest.fn() },
    ...overrides,
  };
}

describe("useShiftBatchUpdate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("既存スタッフの一括更新に成功した場合、完了通知して保留変更を削除する", async () => {
    mockBatchUpdateShiftCells.mockReturnValue({
      unwrap: () => Promise.resolve({ updatedRequests: [request], errors: [] }),
    });
    const props = createProps();
    const { result } = renderHook(() => useShiftBatchUpdate(props));

    await act(async () => {
      await result.current.batchUpdateShifts([
        { staffId: "staff-1", date: "01", newState: "work" },
      ]);
    });

    expect(mockBatchUpdateShiftCells).toHaveBeenCalled();
    expect(props.pendingChangesRef.current.size).toBe(0);
    expect(props.onSaveCompletedRef.current).toHaveBeenCalled();
    expect(result.current.isBatchUpdating).toBe(false);
  });

  it("一部更新エラーが返った場合、失敗通知して再試行可能にする", async () => {
    mockBatchUpdateShiftCells.mockReturnValue({
      unwrap: () =>
        Promise.resolve({
          updatedRequests: [],
          errors: [{ message: "conflict" }],
        }),
    });
    const props = createProps();
    const { result } = renderHook(() => useShiftBatchUpdate(props));

    await act(async () => {
      await result.current.batchUpdateShifts([
        { staffId: "staff-1", date: "01", newState: "work" },
      ]);
    });

    expect(props.onSaveFailedRef.current).toHaveBeenCalledWith(
      "一部の更新に失敗しました。再試行してください。",
    );
    expect(result.current.isBatchUpdating).toBe(false);
  });

  it("一括更新mutationが例外を返した場合、元の状態へrollbackする", async () => {
    mockBatchUpdateShiftCells.mockReturnValue({
      unwrap: () => Promise.reject(new Error("network")),
    });
    const props = createProps();
    const { result } = renderHook(() => useShiftBatchUpdate(props));

    await act(async () => {
      await result.current.batchUpdateShifts([
        { staffId: "staff-1", date: "01", newState: "work" },
      ]);
    });

    expect(props.setShiftDataMap).toHaveBeenCalledTimes(2);
    expect(props.setConnectionState).toHaveBeenCalled();
    expect(props.onSaveFailedRef.current).toHaveBeenCalled();
    expect(props.pendingChangesRef.current.size).toBe(0);
    expect(result.current.isBatchUpdating).toBe(false);
  });

  it("既存リクエストがないスタッフは新規作成して保留変更を削除する", async () => {
    const createdRequest = {
      ...request,
      id: "created-request",
      staffId: "staff-2",
    };
    mockCreateShiftRequest.mockReturnValue({
      unwrap: () => Promise.resolve(createdRequest),
    });
    const props = createProps({ shiftRequestsRef: { current: new Map() } });
    const { result } = renderHook(() => useShiftBatchUpdate(props));

    await act(async () => {
      await result.current.batchUpdateShifts([
        { staffId: "staff-2", date: "01", newState: "work" },
      ]);
    });

    expect(mockCreateShiftRequest).toHaveBeenCalled();
    expect(props.updateShiftRequestState).toHaveBeenCalledWith(createdRequest);
    expect(props.pendingChangesRef.current.size).toBe(0);
  });

  it("保留変更の再試行では保留中のセルを再度一括更新する", async () => {
    mockBatchUpdateShiftCells.mockReturnValue({
      unwrap: () => Promise.resolve({ updatedRequests: [request], errors: [] }),
    });
    const pendingUpdate = {
      staffId: "staff-1",
      date: "01",
      newState: "work" as const,
    };
    const props = createProps({
      pendingChangesRef: { current: new Map([["staff-1-01", pendingUpdate]]) },
    });
    const { result } = renderHook(() => useShiftBatchUpdate(props));

    await act(async () => {
      await result.current.retryPendingChanges();
    });

    expect(mockBatchUpdateShiftCells).toHaveBeenCalled();
    expect(props.pendingChangesRef.current.size).toBe(0);
  });
});
