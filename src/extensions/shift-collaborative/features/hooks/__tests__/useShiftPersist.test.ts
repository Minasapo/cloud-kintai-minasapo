import { act, renderHook } from "@testing-library/react";

import type {
  ShiftDataMap,
  ShiftRequestData,
} from "../../types/collaborative.types";
import { useShiftPersist } from "../useShiftPersist";

const mockUpdateShiftCell = jest.fn();
const mockCreateShiftRequest = jest.fn();
const mockBatchUpdateShifts = jest.fn();
const mockRetryPendingChanges = jest.fn();

jest.mock("@entities/shift/api/shiftApi", () => ({
  useUpdateShiftCellMutation: () => [mockUpdateShiftCell],
  useCreateShiftRequestMutation: () => [mockCreateShiftRequest],
}));

jest.mock("@shared/lib/logger", () => ({
  createLogger: () => ({ error: jest.fn() }),
}));

jest.mock("../useShiftBatchUpdate", () => ({
  useShiftBatchUpdate: () => ({
    isBatchUpdating: false,
    batchUpdateShifts: mockBatchUpdateShifts,
    retryPendingChanges: mockRetryPendingChanges,
  }),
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
  transformShiftCellUpdateToGraphQLInput: jest.fn(() => ({
    input: { id: "request-1" },
  })),
}));

const request: ShiftRequestData = {
  id: "request-1",
  staffId: "staff-1",
  targetMonth: "2026-02",
  entries: [],
  version: 1,
};

function createProps(
  overrides: Partial<Parameters<typeof useShiftPersist>[0]> = {},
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

describe("useShiftPersist", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("既存シフトの更新に成功した場合、保留変更を削除して完了通知する", async () => {
    mockUpdateShiftCell.mockReturnValue({
      unwrap: () => Promise.resolve(request),
    });
    const props = createProps();
    const { result } = renderHook(() => useShiftPersist(props));

    await act(async () => {
      await result.current.updateShift({
        staffId: "staff-1",
        date: "01",
        newState: "work",
      });
    });

    expect(mockUpdateShiftCell).toHaveBeenCalled();
    expect(props.pendingChangesRef.current.size).toBe(0);
    expect(props.setConnectionState).toHaveBeenCalledWith("connected");
    expect(props.onSaveCompletedRef.current).toHaveBeenCalled();
  });

  it("既存シフトの更新に失敗した場合、変更をrollbackして失敗通知する", async () => {
    mockUpdateShiftCell.mockReturnValue({
      unwrap: () => Promise.reject(new Error("network")),
    });
    const props = createProps();
    const { result } = renderHook(() => useShiftPersist(props));

    await act(async () => {
      await result.current.updateShift({
        staffId: "staff-1",
        date: "01",
        newState: "work",
      });
    });

    expect(props.setShiftDataMap).toHaveBeenCalledTimes(2);
    expect(props.pendingChangesRef.current.size).toBe(0);
    expect(props.onSaveFailedRef.current).toHaveBeenCalled();
  });

  it("対象スタッフのシフトが存在しない場合、新規作成mutationを実行する", async () => {
    const createdRequest = {
      ...request,
      id: "created-request",
      staffId: "staff-2",
    };
    mockCreateShiftRequest.mockReturnValue({
      unwrap: () => Promise.resolve(createdRequest),
    });
    const props = createProps({ shiftRequestsRef: { current: new Map() } });
    const { result } = renderHook(() => useShiftPersist(props));

    await act(async () => {
      await result.current.updateShift({
        staffId: "staff-2",
        date: "01",
        newState: "work",
      });
    });

    expect(mockCreateShiftRequest).toHaveBeenCalled();
    expect(props.updateShiftRequestState).toHaveBeenCalledWith(createdRequest);
    expect(props.onPersistCompletedRef.current).toHaveBeenCalledWith(
      createdRequest,
    );
  });
});
