import type { Staff } from "@shared/api/graphql/types";
import { createMockAttendance, createMockStaff } from "@shared/test-utils";
import { renderHook } from "@testing-library/react";
import dayjs from "dayjs";

import { useAttendanceErrorStats } from "../useAttendanceErrorStats";

type Params = Parameters<typeof useAttendanceErrorStats>[0];

const staff: Staff = {
  __typename: "Staff",
  ...createMockStaff({ workType: "weekday" }),
  externalLinks: null,
};

function setup(overrides: Partial<Params> = {}) {
  return renderHook(() =>
    useAttendanceErrorStats({
      staff,
      attendances: [21, 22, 23, 24, 25, 26, 27].map((day) =>
        createMockAttendance({
          id: "",
          staffId: "",
          workDate: `2026-10-${day}`,
          startTime: "",
          endTime: "",
        }),
      ),
      holidayCalendars: [],
      companyHolidayCalendars: [],
      attendanceLoading: false,
      attendancesLoading: false,
      calendarLoading: false,
      attendanceErrorToday: dayjs("2026-10-26"),
      hasError: false,
      ...overrides,
    }),
  );
}

describe("useAttendanceErrorStats", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date("2026-10-26T09:00:00+09:00"));
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllMocks();
  });

  it.each<Partial<Params>>([
    { staff: undefined },
    { staff: { ...staff, id: "" } },
    { attendanceLoading: true },
    { attendancesLoading: true },
    { calendarLoading: true },
    { hasError: true },
  ])("集計に必要な情報が揃わない場合、0件ではなく未集計を返すこと（%j）", (overrides) => {
    const { result } = setup(overrides);

    expect(result.current).toEqual({
      attendanceErrorCount: null,
      isAttendanceError: false,
      isTimeElapsedError: false,
    });
  });

  it("有効なスタッフの過去平日が未打刻の場合、実レコードがなくても3件を返すこと", () => {
    const { result } = setup();

    expect(result.current.attendanceErrorCount).toBe(3);
    expect(result.current.isAttendanceError).toBe(true);
  });

  it.each([
    ["2026-10-26", 0],
    ["2026-10-22", 2],
  ])("利用開始日が%sの場合、それ以前を除外して%d件を返すこと", (usageStartDate, expected) => {
    const { result } = setup({ staff: { ...staff, usageStartDate } });

    expect(result.current.attendanceErrorCount).toBe(expected);
  });

  it("祝日・会社休日の場合、未打刻でも集計から除外すること", () => {
    const common = { id: "holiday-1", name: "休日", createdAt: "", updatedAt: "" };
    const { result } = setup({
      holidayCalendars: [
        { ...common, __typename: "HolidayCalendar", holidayDate: "2026-10-21" },
      ],
      companyHolidayCalendars: [
        { ...common, __typename: "CompanyHolidayCalendar", holidayDate: "2026-10-22" },
      ],
    });

    expect(result.current.attendanceErrorCount).toBe(1);
  });

  it("勤怠管理対象外の場合、正常な集計結果として0件を返すこと", () => {
    const { result } = setup({
      staff: { ...staff, attendanceManagementEnabled: false },
    });

    expect(result.current.attendanceErrorCount).toBe(0);
  });
});
