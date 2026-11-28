import { AdapterDayjs } from "@mui/x-date-pickers/AdapterDayjs";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import dayjs from "dayjs";
import type { PropsWithChildren, ReactElement } from "react";
import type { Control, FieldValues } from "react-hook-form";

import AttendanceEditor from "../AttendanceEditor";

// モック群
const mockUseCloseDates = jest.fn(() => ({
  closeDates: [
    {
      startDate: "2024-07-26",
      endDate: "2024-08-25",
    },
  ],
  loading: false,
  error: null,
}));

jest.mock("react-redux", () => ({
  useDispatch: () => jest.fn(),
}));
jest.mock("@entities/calendar/model/useCalendars", () => ({
  useCalendars: () => ({
    holidayCalendars: [],
    companyHolidayCalendars: [],
  }),
}));
jest.mock(
  "@entities/attendance/model/useCloseDates",
  () => () => mockUseCloseDates(),
);
jest.mock("@entities/attendance/api/attendanceApi", () => ({
  useCreateAttendanceMutation: () => [jest.fn()],
  useUpdateAttendanceMutation: () => [jest.fn()],
}));
jest.mock("@entities/app-config/model/useAppConfig", () => {
  const mockTime = { format: () => "09:00" };
  const mockTimeFn = () => mockTime;
  return () => ({
    derived: {
      lunchRestStartTime: undefined,
      lunchRestEndTime: undefined,
      hourlyPaidHolidayEnabled: false,
      specialHolidayEnabled: false,
      startTime: undefined,
      endTime: undefined,
      absentEnabled: true,
    },
    loading: false,
    config: null,
    getStartTime: mockTimeFn,
    getEndTime: mockTimeFn,
    getLunchRestStartTime: mockTimeFn,
    getLunchRestEndTime: mockTimeFn,
    getAmHolidayStartTime: mockTimeFn,
    getAmHolidayEndTime: mockTimeFn,
    getPmHolidayStartTime: mockTimeFn,
    getPmHolidayEndTime: mockTimeFn,
    getAmPmHolidayEnabled: () => false,
    getSpecialHolidayEnabled: () => false,
    getHourlyPaidHolidayEnabled: () => false,
    getAbsentEnabled: () => true,
  });
});
jest.mock("@app/providers/auth/AuthContext", () => ({
  AuthContext: jest
    .requireActual<typeof import("react")>("react")
    .createContext({
      authStatus: "authenticated",
      cognitoUser: null,
      session: { roles: [] },
      signOut: () => {},
      signIn: () => {},
      hasRole: () => false,
      isCognitoUserRole: () => false,
      isAuthenticated: true,
      isLoading: false,
      roles: [],
    }),
}));
jest.mock("@entities/staff/model/useStaffs/useStaffs", () => ({
  useStaffs: () => ({ loading: false, error: null }),
}));
jest.mock("react-router-dom", () => ({
  Link: ({ children }: PropsWithChildren) => <>{children}</>,
  useNavigate: () => jest.fn(),
  useParams: () => ({ targetWorkDate: "20240115", staffId: "dummy" }),
  useSearchParams: () => [{ get: () => null }, jest.fn()],
}));
jest.mock("@entities/attendance/hooks/useOvertimeRequest", () => ({
  useOvertimeRequest: () => ({
    overtimeRequestEndTime: null,
    hasOvertimeRequest: false,
  }),
}));
jest.mock("@shared/ui/feedback/usePageLeaveGuard", () => ({
  usePageLeaveGuard: () => ({ dialog: null, runWithoutGuard: jest.fn() }),
}));
jest.mock("../../model/useAttendanceRecord", () => ({
  useAttendanceRecord: () => ({
    attendance: null,
    staff: null,
    workDate: dayjs("2024-08-07"),
    historiesLoading: false,
    sortedHistories: [],
    historyIndex: 0,
    setHistoryIndex: jest.fn(),
    applyHistory: jest.fn(),
    refetchAttendance: jest.fn(),
    hasAttendanceFetched: true,
  }),
}));

// react-hook-form mock — formState はテストごとに上書きできる可変オブジェクト
const currentFormState = {
  isDirty: false,
  isValid: true,
  isSubmitting: false,
};

jest.mock("react-hook-form", () => ({
  useForm: () => ({
    register: jest.fn(),
    control: {} as unknown as Control<FieldValues>,
    watch: jest.fn(),
    setValue: jest.fn(),
    getValues: jest.fn(),
    handleSubmit: () => jest.fn(),
    reset: jest.fn(),
    get formState() {
      return {
        errors: {},
        isDirty: currentFormState.isDirty,
        isValid: currentFormState.isValid,
        isSubmitting: currentFormState.isSubmitting,
      };
    },
  }),
  useFieldArray: () => ({
    fields: [],
    remove: jest.fn(),
    append: jest.fn(),
    replace: jest.fn(),
    update: jest.fn(),
  }),
  Controller: ({
    render,
  }: {
    render: (params: {
      field: Record<string, unknown>;
      fieldState: Record<string, unknown>;
      formState: Record<string, unknown>;
    }) => ReactElement;
  }) => render({ field: {}, fieldState: {}, formState: {} }),
  useWatch: jest.fn(),
  useFormState: () => ({ errors: {} }),
}));

describe("AttendanceEditor SaveButton", () => {
  const renderEditor = (state: {
    isDirty: boolean;
    isValid: boolean;
    isSubmitting: boolean;
  }) => {
    currentFormState.isDirty = state.isDirty;
    currentFormState.isValid = state.isValid;
    currentFormState.isSubmitting = state.isSubmitting;
    render(
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <AttendanceEditor readOnly={false} />
      </LocalizationProvider>,
    );
  };

  test("保存ボタンは isDirty=false で無効", async () => {
    renderEditor({ isDirty: false, isValid: true, isSubmitting: false });
    const btn = await screen.findByRole("button", {
      name: "保存(スタッフ通知あり)",
    });
    expect(btn).toBeDisabled();
  });

  test("保存ボタンは isValid=false で無効", async () => {
    renderEditor({ isDirty: true, isValid: false, isSubmitting: false });
    const btn = await screen.findByRole("button", {
      name: "保存(スタッフ通知あり)",
    });
    expect(btn).toBeDisabled();
  });

  test("保存ボタンは isSubmitting=true で無効", async () => {
    renderEditor({ isDirty: true, isValid: true, isSubmitting: true });
    const btn = await screen.findByRole("button", {
      name: "保存(スタッフ通知あり)",
    });
    expect(btn).toBeDisabled();
  });

  test("保存ボタンは isDirty=true && isValid=true && isSubmitting=false で有効", async () => {
    renderEditor({ isDirty: true, isValid: true, isSubmitting: false });
    const btn = await screen.findByRole("button", {
      name: "保存(スタッフ通知あり)",
    });
    expect(btn).toBeEnabled();
  });

  test("勤務日ラベルは表示しない", async () => {
    renderEditor({ isDirty: true, isValid: true, isSubmitting: false });

    expect(screen.queryByText("勤務日")).not.toBeInTheDocument();
  });

  test("設定済みの締め期間をカレンダーに表示する", async () => {
    renderEditor({ isDirty: true, isValid: true, isSubmitting: false });

    expect(
      await screen.findByText("2024/07/26 〜 2024/08/25"),
    ).toBeInTheDocument();
  });

  test("保存オプションでスタッフ通知なしを選択できる", async () => {
    const user = userEvent.setup();
    renderEditor({ isDirty: true, isValid: true, isSubmitting: false });

    await user.click(
      await screen.findByTestId("attendance-save-options-button"),
    );
    await user.click(
      await screen.findByRole("menuitem", { name: "保存(スタッフ通知なし)" }),
    );

    expect(
      screen.getByRole("button", { name: "保存(スタッフ通知なし)" }),
    ).toBeEnabled();
  });
});
