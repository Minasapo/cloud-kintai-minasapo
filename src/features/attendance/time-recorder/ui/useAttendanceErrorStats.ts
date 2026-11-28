import {
  Attendance,
  CompanyHolidayCalendar,
  HolidayCalendar,
  Staff,
} from "@shared/api/graphql/types";
import dayjs from "dayjs";
import { useMemo } from "react";

import { summarizeAttendanceErrors } from "./timeRecorderUtils";

type UseAttendanceErrorStatsParams = {
  staff: Staff | undefined;
  attendances: Attendance[];
  holidayCalendars: HolidayCalendar[];
  companyHolidayCalendars: CompanyHolidayCalendar[];
  attendanceLoading: boolean;
  attendancesLoading: boolean;
  calendarLoading: boolean;
  attendanceErrorToday: dayjs.Dayjs;
  hasError: boolean;
};

export function useAttendanceErrorStats({
  staff,
  attendances,
  holidayCalendars,
  companyHolidayCalendars,
  attendanceLoading,
  attendancesLoading,
  calendarLoading,
  attendanceErrorToday,
  hasError,
}: UseAttendanceErrorStatsParams) {
  const { errorCount, hasTimeElapsedError } = useMemo(() => {
    if (
      !staff?.id ||
      hasError ||
      attendanceLoading ||
      attendancesLoading ||
      calendarLoading
    ) {
      return { errorCount: null, hasTimeElapsedError: false };
    }
    return summarizeAttendanceErrors({
      staff,
      attendances,
      holidayCalendars,
      companyHolidayCalendars,
      today: attendanceErrorToday,
    });
  }, [
    staff,
    attendances,
    holidayCalendars,
    companyHolidayCalendars,
    attendanceLoading,
    attendancesLoading,
    calendarLoading,
    attendanceErrorToday,
    hasError,
  ]);
  return {
    attendanceErrorCount: errorCount,
    isAttendanceError: errorCount !== null && errorCount > 0,
    isTimeElapsedError: hasTimeElapsedError,
  };
}
