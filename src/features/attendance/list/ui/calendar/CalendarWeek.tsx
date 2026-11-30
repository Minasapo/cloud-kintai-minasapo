import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import {
  Attendance,
  CompanyHolidayCalendar,
  HolidayCalendar,
  Staff,
} from "@shared/api/graphql/types";
import { Dayjs } from "dayjs";

import { MonthTerm } from "../../lib/monthlyTermUtils";
import { CalendarDayCard } from "./CalendarDayCard";
import { SimpleCalendarDay } from "./SimpleCalendarDay";
import { CalendarDayInteractionProps } from "./types";

type CalendarWeekProps = CalendarDayInteractionProps & {
  week: Dayjs[];
  simple: boolean;
  resolvedCurrentMonth: Dayjs;
  selectedDate?: Dayjs | null;
  attendanceMap: Map<string, Attendance>;
  staff: Staff | null | undefined;
  holidayCalendars: HolidayCalendar[];
  companyHolidayCalendars: CompanyHolidayCalendar[];
  monthlyTerms: MonthTerm[];
};

export function CalendarWeek({
  week,
  simple,
  resolvedCurrentMonth,
  selectedDate,
  attendanceMap,
  staff,
  holidayCalendars,
  companyHolidayCalendars,
  monthlyTerms,
  handleDayClick,
  onOpenInRightPanel,
}: CalendarWeekProps) {
  return (
    <div
      className={`grid grid-cols-7 ${simple ? "gap-1" : "gap-3 lg:gap-2.5"}`}
    >
      {week.map((date) =>
        simple ? (
          <SimpleCalendarDay
            key={date.format(AttendanceDate.DataFormat)}
            date={date}
            resolvedCurrentMonth={resolvedCurrentMonth}
            selectedDate={selectedDate}
            attendance={attendanceMap.get(
              date.format(AttendanceDate.DataFormat),
            )}
            staff={staff}
            holidayCalendars={holidayCalendars}
            companyHolidayCalendars={companyHolidayCalendars}
            handleDayClick={handleDayClick}
          />
        ) : (
          <CalendarDayCard
            key={date.format(AttendanceDate.DataFormat)}
            date={date}
            resolvedCurrentMonth={resolvedCurrentMonth}
            selectedDate={selectedDate}
            attendance={attendanceMap.get(
              date.format(AttendanceDate.DataFormat),
            )}
            staff={staff}
            holidayCalendars={holidayCalendars}
            companyHolidayCalendars={companyHolidayCalendars}
            monthlyTerms={monthlyTerms}
            handleDayClick={handleDayClick}
            onOpenInRightPanel={onOpenInRightPanel}
          />
        ),
      )}
    </div>
  );
}
