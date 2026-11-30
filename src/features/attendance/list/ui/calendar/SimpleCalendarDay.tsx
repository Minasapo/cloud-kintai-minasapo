import {
  Attendance,
  CompanyHolidayCalendar,
  HolidayCalendar,
  Staff,
} from "@shared/api/graphql/types";
import { Dayjs } from "dayjs";

import { getCalendarDaySurfaceState } from "../../lib/attendanceStatusUtils";
import { getSimpleDayClassName } from "../../lib/calendarDayStyles";
import { CalendarDayInteractionProps } from "./types";

type SimpleCalendarDayProps = CalendarDayInteractionProps & {
  date: Dayjs;
  resolvedCurrentMonth: Dayjs;
  selectedDate?: Dayjs | null;
  attendance: Attendance | undefined;
  staff: Staff | null | undefined;
  holidayCalendars: HolidayCalendar[];
  companyHolidayCalendars: CompanyHolidayCalendar[];
};

export function SimpleCalendarDay({
  date,
  resolvedCurrentMonth,
  selectedDate,
  attendance,
  staff,
  holidayCalendars,
  companyHolidayCalendars,
  handleDayClick,
}: SimpleCalendarDayProps) {
  const daySurfaceState = getCalendarDaySurfaceState({
    date,
    staff,
    holidayCalendars,
    companyHolidayCalendars,
  });
  const isCurrentMonth = date.isSame(resolvedCurrentMonth, "month");
  const isSelected = Boolean(selectedDate && date.isSame(selectedDate, "day"));
  const isSaturday = date.day() === 6;
  const hasPunch = Boolean(attendance?.startTime || attendance?.endTime);

  return (
    <button
      type="button"
      className={getSimpleDayClassName({
        isSelected,
        isCurrentMonth,
        isSaturday,
        holidayLike: daySurfaceState.holidayLike,
        hasPunch,
      })}
      onClick={() => handleDayClick(date)}
      disabled={!isCurrentMonth}
      aria-pressed={isSelected}
    >
      {date.date()}
    </button>
  );
}
