import { act, renderHook } from "@testing-library/react";

import { AUTO_SAVE_DELAY, createDefaultRows } from "../../shiftPlanUtils";
import { useAutoSave } from "../useAutoSave";

describe("useAutoSave", () => {
  const rows = createDefaultRows(2026);
  const recordIds = {};

  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it("dirtyな有効行がある場合、入力停止後に保存すること", async () => {
    const performSave = jest.fn().mockResolvedValue(true);
    const { result } = renderHook(() =>
      useAutoSave({
        isDirty: true,
        currentRows: rows,
        selectedYear: 2026,
        yearRecordIds: recordIds,
        performSave,
      }),
    );

    expect(result.current.isAutoSaving).toBe(false);
    await act(async () => {
      jest.advanceTimersByTime(AUTO_SAVE_DELAY);
      await Promise.resolve();
    });
    expect(performSave).toHaveBeenCalledWith(rows, 2026, recordIds, false);
    expect(result.current.isAutoSaving).toBe(false);
  });

  it("連続して変更された場合、最後の変更だけをデバウンス保存すること", async () => {
    const performSave = jest.fn().mockResolvedValue(true);
    const { rerender } = renderHook(
      ({ currentRows }) =>
        useAutoSave({
          isDirty: true,
          currentRows,
          selectedYear: 2026,
          yearRecordIds: recordIds,
          performSave,
        }),
      { initialProps: { currentRows: rows } },
    );
    const changedRows = rows.map((row) =>
      row.month === 1 ? { ...row, dailyCapacity: ["3"] } : row,
    );
    rerender({ currentRows: changedRows });
    act(() => jest.advanceTimersByTime(AUTO_SAVE_DELAY - 1));
    expect(performSave).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(1);
      await Promise.resolve();
    });
    expect(performSave).toHaveBeenCalledTimes(1);
    expect(performSave).toHaveBeenCalledWith(
      changedRows,
      2026,
      recordIds,
      false,
    );
  });

  it("dirtyでない、空の行、または未入力の有効行の場合は保存しないこと", () => {
    const performSave = jest.fn();
    const invalidRows = rows.map((row) =>
      row.month === 1 ? { ...row, editStart: "" } : row,
    );
    const cases = [
      { isDirty: false, currentRows: rows },
      { isDirty: true, currentRows: [] },
      { isDirty: true, currentRows: invalidRows },
    ];

    cases.forEach(({ isDirty, currentRows }) => {
      renderHook(() =>
        useAutoSave({
          isDirty,
          currentRows,
          selectedYear: 2026,
          yearRecordIds: recordIds,
          performSave,
        }),
      );
    });
    act(() => jest.advanceTimersByTime(AUTO_SAVE_DELAY));
    expect(performSave).not.toHaveBeenCalled();
  });

  it("保存が失敗してもisAutoSavingを解除すること", async () => {
    const performSave = jest.fn().mockRejectedValue(new Error("failed"));
    const { result } = renderHook(() =>
      useAutoSave({
        isDirty: true,
        currentRows: rows,
        selectedYear: 2026,
        yearRecordIds: recordIds,
        performSave,
      }),
    );
    await act(async () => {
      jest.advanceTimersByTime(AUTO_SAVE_DELAY);
      await Promise.resolve();
    });
    expect(performSave).toHaveBeenCalled();
    expect(result.current.isAutoSaving).toBe(false);
  });
});
