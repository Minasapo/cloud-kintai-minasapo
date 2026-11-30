import { act, renderHook } from "@testing-library/react";

import { useAttendanceEditorValidation } from "../useAttendanceEditorValidation";

const mockCollectAttendanceErrorMessages = jest.fn(
  (_errors: unknown) => [] as string[],
);
const mockUseOvertimeError = jest.fn((_params: unknown) => null as string | null);

let mockRecord: Record<string, unknown>;

jest.mock("@entities/attendance/hooks/useOvertimeRequest", () => ({
  useOvertimeRequest: () => ({
    overtimeRequestEndTime: null,
    hasOvertimeRequest: false,
  }),
}));

jest.mock("@entities/attendance/validation/collectErrorMessages", () => ({
  collectAttendanceErrorMessages: (errors: unknown) =>
    mockCollectAttendanceErrorMessages(errors),
}));

jest.mock("../useAttendanceEditForm", () => ({
  useAttendanceEditForm: () => ({
    register: jest.fn(),
    control: {},
    setValue: jest.fn(),
    getValues: jest.fn(),
    watch: jest.fn(),
    handleSubmit: jest.fn(),
    reset: jest.fn(),
    errors: { startTime: { message: "開始時間が不正です" } },
    isDirty: false,
    isValid: true,
    isSubmitting: false,
    restFields: [],
    restRemove: jest.fn(),
    restAppend: jest.fn(),
    restReplace: jest.fn(),
    restUpdate: jest.fn(),
    hourlyPaidHolidayTimeFields: [],
    hourlyPaidHolidayTimeRemove: jest.fn(),
    hourlyPaidHolidayTimeAppend: jest.fn(),
    hourlyPaidHolidayTimeUpdate: jest.fn(),
    hourlyPaidHolidayTimeReplace: jest.fn(),
    submitErrorMessage: null,
    setSubmitError: jest.fn(),
    clearSubmitError: jest.fn(),
  }),
}));

jest.mock("../useAttendanceEditorTimeSummary", () => ({
  useAttendanceEditorTimeSummary: () => ({
    watchedEndTime: null,
    totalProductionTime: 0,
    totalHourlyPaidHolidayTime: 0,
    isOnBreak: false,
  }),
}));

jest.mock("../useAttendanceRecord", () => ({
  useAttendanceRecord: () => mockRecord,
}));

jest.mock("../useOvertimeError", () => ({
  useOvertimeError: (params: unknown) => mockUseOvertimeError(params),
}));

describe("useAttendanceEditorValidation", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCollectAttendanceErrorMessages.mockReturnValue([]);
    mockUseOvertimeError.mockReturnValue(null);
    mockRecord = {
      attendance: null,
      staff: null,
      workDate: null,
      historiesLoading: false,
      sortedHistories: [],
      historyIndex: 0,
      setHistoryIndex: jest.fn(),
      applyHistory: jest.fn(),
      hasAttendanceFetched: true,
    };
  });

  const renderValidationHook = () =>
    renderHook(() =>
      useAttendanceEditorValidation({
        targetStaffId: "staff-001",
        targetWorkDate: "2024-05-10",
        readOnly: false,
        appConfig: {} as never,
        configEndTime: { format: () => "18:00" } as never,
        isAuthenticated: true,
      }),
    );

  it("バリデーションエラーが発生した場合、errorMessages にエラーメッセージを反映すること", () => {
    mockCollectAttendanceErrorMessages.mockReturnValue(["開始時間が不正です"]);

    const { result } = renderValidationHook();

    expect(result.current.errorMessages).toEqual(["開始時間が不正です"]);
    expect(mockCollectAttendanceErrorMessages).toHaveBeenCalledWith({
      startTime: { message: "開始時間が不正です" },
    });
  });

  it("残業エラーが発生した場合、overtimeError にエラーメッセージを反映すること", () => {
    mockUseOvertimeError.mockReturnValue("残業時間の申請が必要です");

    const { result } = renderValidationHook();

    expect(result.current.overtimeError).toBe("残業時間の申請が必要です");
  });

  it("変更申請が存在しない場合、changeRequests は空配列になること", () => {
    mockRecord.attendance = null;

    const { result } = renderValidationHook();

    expect(result.current.changeRequests).toEqual([]);
  });

  it("変更申請から null と完了済みを除外し、未完了の申請だけを公開すること", () => {
    const pendingRequest = { id: "pending", completed: false };
    mockRecord.attendance = {
      changeRequests: [
        null,
        { id: "completed", completed: true },
        pendingRequest,
      ],
    };

    const { result } = renderValidationHook();

    expect(result.current.changeRequests).toEqual([pendingRequest]);
  });

  it("highlightStartTime の初期値は false であり、setHighlightStartTime で更新できること", () => {
    const { result } = renderValidationHook();

    expect(result.current.highlightStartTime).toBe(false);

    act(() => {
      result.current.setHighlightStartTime(true);
    });

    expect(result.current.highlightStartTime).toBe(true);
  });
});
