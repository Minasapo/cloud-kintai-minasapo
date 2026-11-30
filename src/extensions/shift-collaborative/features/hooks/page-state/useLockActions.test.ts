import { act, renderHook } from "@testing-library/react";

import { useLockActions } from "./useLockActions";

const mockSelectionActions = {
  hasEditLockForSelected: false,
  isOthersEditingSelected: false,
  handleAcquireEditLock: jest.fn(),
  handleReleaseEditLock: jest.fn(),
  handleForceReleaseLock: jest.fn(),
};

jest.mock("./useEditLockSelectionActions", () => ({
  useEditLockSelectionActions: () => mockSelectionActions,
}));

const cell = (state: string, isLocked = false) => ({ state, isLocked });

function createProps(overrides = {}) {
  const shiftDataMap = new Map([
    [
      "staff-1",
      new Map([
        ["01", cell("work")],
        ["02", cell("empty")],
        ["03", cell("work", true)],
      ]),
    ],
    [
      "staff-2",
      new Map([
        ["01", cell("work")],
        ["02", cell("holiday", true)],
      ]),
    ],
  ]);
  const getCellData = (staffId: string, date: string) =>
    shiftDataMap.get(staffId)?.get(date);

  return {
    selectionCount: 1,
    selectedCells: [{ staffId: "staff-1", date: "01" }],
    focusedCell: null,
    getCellData,
    dateKeys: ["01", "02", "03"],
    shiftDataMap,
    isEditingDisabled: false,
    isAdmin: true,
    targetMonth: "2026-03",
    hasEditLock: jest.fn(() => true),
    isCellBeingEdited: jest.fn(() => false),
    getCellEditor: jest.fn(),
    startEditingCell: jest.fn(),
    stopEditingCell: jest.fn(),
    refreshLocks: jest.fn(),
    batchUpdateShifts: jest.fn().mockResolvedValue(undefined),
    forceReleaseCell: jest.fn(),
    networkEditDisabledMessage: "network disabled",
    setEditLockError: jest.fn(),
    ...overrides,
  };
}

describe("useLockActions", () => {
  beforeEach(() => jest.clearAllMocks());

  it("編集無効時はロック操作を行わずエラーを設定する", async () => {
    const props = createProps({ isEditingDisabled: true });
    const { result } = renderHook(() => useLockActions(props));

    await act(async () => {
      await result.current.handleLockCells();
    });

    expect(props.setEditLockError).toHaveBeenCalledWith("network disabled");
    expect(props.batchUpdateShifts).not.toHaveBeenCalled();
  });

  it("管理者でない場合はロック操作を行わない", async () => {
    const props = createProps({ isAdmin: false });
    const { result } = renderHook(() => useLockActions(props));

    await act(async () => {
      await result.current.handleLockCells();
    });

    expect(props.batchUpdateShifts).not.toHaveBeenCalled();
    expect(props.setEditLockError).not.toHaveBeenCalled();
  });

  it("選択セルの未ロック状態だけをロック更新する", async () => {
    const props = createProps({
      selectedCells: [
        { staffId: "staff-1", date: "01" },
        { staffId: "staff-1", date: "03" },
      ],
    });
    const { result } = renderHook(() => useLockActions(props));

    await act(async () => {
      await result.current.handleLockCells();
    });

    expect(props.batchUpdateShifts).toHaveBeenCalledWith([
      { staffId: "staff-1", date: "01", isLocked: true },
    ]);
    expect(result.current.hasLocked).toBe(true);
    expect(result.current.hasUnlocked).toBe(true);
  });

  it("スタッフ行の空セルを除外してロック更新する", async () => {
    const props = createProps();
    const { result } = renderHook(() => useLockActions(props));

    await act(async () => {
      result.current.handleLockStaffRow("staff-1");
    });

    expect(props.batchUpdateShifts).toHaveBeenCalledWith([
      { staffId: "staff-1", date: "01", isLocked: true },
    ]);
  });

  it("月全体では空セルと変更不要セルを除外する", () => {
    const props = createProps();
    const { result } = renderHook(() => useLockActions(props));

    act(() => {
      result.current.handleLockMonth();
    });

    expect(props.batchUpdateShifts).toHaveBeenCalledWith([
      { staffId: "staff-1", date: "01", isLocked: true },
      { staffId: "staff-2", date: "01", isLocked: true },
    ]);
  });

  it("エラー解除ハンドラーはnullを設定する", () => {
    const props = createProps();
    const { result } = renderHook(() => useLockActions(props));

    act(() => {
      result.current.clearEditLockError();
    });

    expect(props.setEditLockError).toHaveBeenCalledWith(null);
  });
});
