import { act, renderHook } from "@testing-library/react";
import dayjs from "dayjs";

import { useAttendanceEditorState } from "../useAttendanceEditorState";

const mockNavigate = jest.fn();
const mockUseAttendanceSubmit = jest.fn();
const mockRunWithoutGuard = jest.fn((callback: () => void) => callback());

let mockParams: { targetWorkDate?: string; staffId?: string } = {};
let mockSearchParams = new URLSearchParams();
let mockRecord: Record<string, unknown>;

jest.mock("react-router-dom", () => ({
  useNavigate: () => mockNavigate,
  useParams: () => mockParams,
  useSearchParams: () => [mockSearchParams],
}));

jest.mock("@app/providers/auth/AuthContext", () => {
  const { createContext } = jest.requireActual("react");
  return {
    AuthContext: createContext({
      authStatus: "authenticated",
      cognitoUser: { id: "current-user" },
    }),
  };
});

jest.mock("@entities/app-config/model/useAppConfig", () => ({
  __esModule: true,
  default: () => ({
    loading: false,
    config: { id: "config" },
    derived: {
      lunchRestStartTime: "12:00",
      lunchRestEndTime: "13:00",
      hourlyPaidHolidayEnabled: true,
      specialHolidayEnabled: true,
      startTime: "09:00",
      endTime: "18:00",
      absentEnabled: true,
    },
  }),
}));

jest.mock("@entities/attendance/hooks/useOvertimeRequest", () => ({
  useOvertimeRequest: () => ({
    overtimeRequestEndTime: null,
    hasOvertimeRequest: false,
  }),
}));

jest.mock("@entities/attendance/model/useCloseDates", () => ({
  __esModule: true,
  default: () => ({
    closeDates: [],
    loading: false,
    error: null,
  }),
}));

jest.mock("@entities/attendance/validation/collectErrorMessages", () => ({
  collectAttendanceErrorMessages: () => [],
}));

jest.mock("@entities/calendar/model/useCalendars", () => ({
  useCalendars: () => ({
    holidayCalendars: [],
    companyHolidayCalendars: [],
  }),
}));

jest.mock("@entities/staff/model/useStaffs/useStaffs", () => ({
  useStaffs: () => ({ loading: false, error: null }),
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
    errors: {},
    isDirty: false,
    isValid: true,
    isSubmitting: false,
    restFields: [],
    restRemove: jest.fn(),
    restAppend: jest.fn(),
    restUpdate: jest.fn(),
    restReplace: jest.fn(),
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

jest.mock("../useAttendanceRecord", () => ({
  useAttendanceRecord: () => mockRecord,
}));

jest.mock("../useAttendanceEditorHandlers", () => ({
  useAttendanceEditorHandlers: () => ({
    handleAbsentFlagChange: jest.fn(),
    handleSpecialHolidayFlagChange: jest.fn(),
    handleGoDirectlyChange: jest.fn(),
    dialog: null,
    runWithoutGuard: mockRunWithoutGuard,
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

jest.mock("../useAttendanceMutations", () => ({
  useAttendanceMutations: () => ({
    handleUpdateAttendance: jest.fn(),
    handleCreateAttendance: jest.fn(),
  }),
}));

jest.mock("../useAttendanceSubmit", () => ({
  useAttendanceSubmit: (params: unknown) => mockUseAttendanceSubmit(params),
}));

jest.mock("../useOvertimeError", () => ({
  useOvertimeError: () => null,
}));

describe("useAttendanceEditorState", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockParams = {};
    mockSearchParams = new URLSearchParams();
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
    mockUseAttendanceSubmit.mockReturnValue({
      onSubmit: jest.fn(),
      onSubmitWithoutNotification: jest.fn(),
    });
  });

  it("管理者編集では月を維持した一覧パスを返し、送信後の遷移をガード解除して実行する", () => {
    mockParams = {
      targetWorkDate: "2026-08-19",
      staffId: "staff-001",
    };
    mockSearchParams = new URLSearchParams("month=2026-08&source=calendar");

    const { result } = renderHook(() => useAttendanceEditorState({}));

    expect(result.current.attendanceListPath).toBe(
      "/admin/staff/staff-001/attendance?month=2026-08",
    );

    const submitParams = mockUseAttendanceSubmit.mock.calls[0][0];
    act(() => submitParams.navigateToAttendanceList());

    expect(mockRunWithoutGuard).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith(
      "/admin/staff/staff-001/attendance?month=2026-08",
    );
  });

  it("勤務日を表示月として優先し、管理者の月変更では他のクエリを維持して月初へ遷移する", () => {
    mockParams = {
      targetWorkDate: "2026-08-19",
      staffId: "staff-001",
    };
    mockSearchParams = new URLSearchParams("month=2026-07&source=calendar");
    mockRecord.workDate = dayjs("2026-08-19");

    const { result } = renderHook(() => useAttendanceEditorState({}));

    expect(result.current.currentMonth.format("YYYY-MM-DD")).toBe("2026-08-01");

    act(() => result.current.handleMonthChange(dayjs("2026-09-18")));

    expect(mockNavigate).toHaveBeenCalledWith(
      "/admin/attendances/edit/2026-09-01/staff-001?month=2026-09&source=calendar",
    );
  });

  it("スタッフ編集の日付選択では選択日の月と既存クエリを含む編集パスを組み立てる", () => {
    mockSearchParams = new URLSearchParams("month=2026-08&source=list");

    const { result } = renderHook(() => useAttendanceEditorState({}));

    expect(result.current.buildCalendarNavigatePath("2026-10-12")).toBe(
      "/attendance/2026-10-12/edit?month=2026-10&source=list",
    );
  });

  it("変更申請から null と完了済みを除外し、未完了の申請だけを公開する", () => {
    const pendingRequest = { id: "pending", completed: false };
    mockRecord.attendance = {
      changeRequests: [
        null,
        { id: "completed", completed: true },
        pendingRequest,
      ],
    };

    const { result } = renderHook(() => useAttendanceEditorState({}));

    expect(result.current.changeRequests).toEqual([pendingRequest]);
  });
});
