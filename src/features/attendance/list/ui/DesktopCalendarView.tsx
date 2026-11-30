import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import ErrorIcon from "@mui/icons-material/Error";
import { Box, Chip, Stack, Tooltip, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import {
  Attendance,
  CloseDate,
  CompanyHolidayCalendar,
  HolidayCalendar,
  Staff,
} from "@shared/api/graphql/types";
import { designTokenVar } from "@shared/designSystem";
import { AppIconButton } from "@shared/ui/button";
import dayjs, { Dayjs } from "dayjs";
import { type CSSProperties, useMemo } from "react";

import { buildWeeks } from "../lib/attendanceStatusUtils";
import { resolveMonthlyTerms } from "../lib/monthlyTermUtils";
import { useOptionalAttendanceListContext } from "./AttendanceListContext";
import { CalendarWeek } from "./calendar/CalendarWeek";

const DAYS_OF_WEEK = ["日", "月", "火", "水", "木", "金", "土"];
const CALENDAR_BACKGROUND = designTokenVar(
  "component.attendanceCalendar.shell.background",
  "#FFFFFF",
);
const CALENDAR_BORDER = designTokenVar(
  "component.attendanceCalendar.shell.borderColor",
  "#D9E2DD",
);
const CALENDAR_SIMPLE_RADIUS = designTokenVar(
  "component.attendanceCalendar.shell.simpleRadius",
  "2px",
);
const CALENDAR_STANDARD_RADIUS = designTokenVar(
  "component.attendanceCalendar.shell.standardRadius",
  "28px",
);
const CALENDAR_SIMPLE_PADDING = designTokenVar(
  "component.attendanceCalendar.shell.simplePadding",
  "16px",
);
const CALENDAR_STANDARD_PADDING = designTokenVar(
  "component.attendanceCalendar.shell.standardPadding",
  "20px",
);
const CALENDAR_LARGE_PADDING = designTokenVar(
  "component.attendanceCalendar.shell.largePadding",
  "24px",
);
const CALENDAR_TITLE = designTokenVar(
  "component.attendanceCalendar.titleColor",
  "#1E2A25",
);
const CALENDAR_MUTED_TEXT = designTokenVar(
  "component.attendanceCalendar.mutedTextColor",
  "#5E726A",
);

type Props = {
  attendances?: Attendance[];
  staff?: Staff | null | undefined;
  holidayCalendars?: HolidayCalendar[];
  companyHolidayCalendars?: CompanyHolidayCalendar[];
  navigate?: (path: string) => void;
  buildNavigatePath?: (formattedWorkDate: string) => string;
  closeDates?: CloseDate[];
  closeDatesLoading?: boolean;
  closeDatesError?: Error | null;
  currentMonth?: Dayjs;
  onMonthChange?: (nextMonth: Dayjs) => void;
  onOpenInRightPanel?: (
    attendance: Attendance | undefined,
    date: Dayjs,
  ) => void;
  selectedDate?: Dayjs | null;
  simple?: boolean;
};

export default function DesktopCalendarView({
  attendances: attendancesProp,
  staff: staffProp,
  holidayCalendars: holidayCalendarsProp,
  companyHolidayCalendars: companyHolidayCalendarsProp,
  navigate: navigateProp,
  buildNavigatePath,
  closeDates: closeDatesProp,
  closeDatesLoading: closeDatesLoadingProp,
  closeDatesError: closeDatesErrorProp,
  currentMonth: currentMonthProp,
  onMonthChange: onMonthChangeProp,
  onOpenInRightPanel,
  selectedDate: selectedDateProp,
  simple = false,
}: Props) {
  const context = useOptionalAttendanceListContext();
  const attendances = attendancesProp ?? context?.attendances ?? [];
  const staff = staffProp ?? context?.staff;
  const holidayCalendars =
    holidayCalendarsProp ?? context?.holidayCalendars ?? [];
  const companyHolidayCalendars =
    companyHolidayCalendarsProp ?? context?.companyHolidayCalendars ?? [];
  const navigate = navigateProp ?? context?.navigate;
  const closeDates = closeDatesProp ?? context?.closeDates ?? [];
  const closeDatesLoading =
    closeDatesLoadingProp ?? context?.closeDatesLoading ?? false;
  const closeDatesError =
    closeDatesErrorProp ?? context?.closeDatesError ?? null;
  const currentMonth =
    currentMonthProp ?? context?.currentMonth ?? dayjs().startOf("month");
  const selectedDate = selectedDateProp ?? context?.currentMonth ?? null;
  const onMonthChange = onMonthChangeProp ?? context?.onMonthChange;
  const theme = useTheme();
  const resolvedCurrentMonth = currentMonth;

  const updateMonth = (updater: (prev: Dayjs) => Dayjs) => {
    const nextMonth = updater(resolvedCurrentMonth);
    if (!onMonthChange) return;
    onMonthChange(nextMonth);
  };

  const attendanceMap = useMemo(() => {
    return attendances.reduce((map, attendance) => {
      if (attendance.workDate) {
        map.set(attendance.workDate, attendance);
      }
      return map;
    }, new Map<string, Attendance>());
  }, [attendances]);

  const weeks = useMemo(
    () => buildWeeks(resolvedCurrentMonth),
    [resolvedCurrentMonth],
  );

  const handleDayClick = (date: Dayjs) => {
    if (!navigate) return;
    const formatted = date.format(AttendanceDate.QueryParamFormat);
    const path = buildNavigatePath
      ? buildNavigatePath(formatted)
      : `/attendance/${formatted}/edit`;
    navigate(path);
  };

  const termPalette = useMemo(
    () => [
      theme.palette.info.main,
      theme.palette.success.main,
      theme.palette.warning.main,
      theme.palette.secondary.main,
    ],
    [
      theme.palette.info.main,
      theme.palette.success.main,
      theme.palette.warning.main,
      theme.palette.secondary.main,
    ],
  );

  const monthlyTerms = useMemo(
    () => resolveMonthlyTerms(resolvedCurrentMonth, closeDates, termPalette),
    [closeDates, resolvedCurrentMonth, termPalette],
  );
  const showFallbackNotice =
    monthlyTerms.length === 1 &&
    monthlyTerms[0]?.source === "fallback" &&
    !closeDatesLoading;
  const showCloseDateError = Boolean(closeDatesError);

  return (
    <div
      className={`hidden border md:block ${
        simple
          ? "p-[var(--attendance-calendar-simple-padding)]"
          : "p-[var(--attendance-calendar-standard-padding)] lg:p-[var(--attendance-calendar-large-padding)]"
      }`}
      style={
        {
          "--attendance-calendar-simple-padding": CALENDAR_SIMPLE_PADDING,
          "--attendance-calendar-standard-padding": CALENDAR_STANDARD_PADDING,
          "--attendance-calendar-large-padding": CALENDAR_LARGE_PADDING,
          backgroundColor: CALENDAR_BACKGROUND,
          borderColor: CALENDAR_BORDER,
          borderRadius: simple ? CALENDAR_SIMPLE_RADIUS : CALENDAR_STANDARD_RADIUS,
        } as CSSProperties & Record<`--${string}`, string>
      }
    >
      <Stack spacing={0.75} sx={{ mb: 2 }}>
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
        >
          <Typography variant="h6" sx={{ color: CALENDAR_TITLE, fontWeight: 700 }}>
            {resolvedCurrentMonth.format(simple ? "YYYY年MM月" : "YYYY年M月")}
          </Typography>
          <Stack direction="row" spacing={1} alignItems="center">
            <AppIconButton
              aria-label="previous-month"
              onClick={() => updateMonth((prev) => prev.add(-1, "month"))}
              size="sm"
            >
              <ChevronLeftIcon />
            </AppIconButton>
            <AppIconButton
              onClick={() => updateMonth(() => dayjs().startOf("month"))}
              aria-label="今月に戻る"
              size="sm"
              tooltip="今月に戻る"
            >
              <Typography variant="body2">今月</Typography>
            </AppIconButton>
            <AppIconButton
              aria-label="next-month"
              onClick={() => updateMonth((prev) => prev.add(1, "month"))}
              size="sm"
            >
              <ChevronRightIcon />
            </AppIconButton>
          </Stack>
        </Stack>

        <Stack spacing={0.5}>
          <Stack
            direction="row"
            spacing={0.5}
            alignItems="center"
            flexWrap="wrap"
            useFlexGap
          >
            <Typography variant="body2" sx={{ color: CALENDAR_MUTED_TEXT }}>
              集計期間:
            </Typography>
            {monthlyTerms.map((term, index) => {
              const isFallbackTerm = term.source === "fallback";

              return (
                <Chip
                  key={`${term.label}-${index}`}
                  size="small"
                  label={
                    <Stack
                      direction="row"
                      alignItems="center"
                      spacing={0.5}
                      component="span"
                    >
                      {showFallbackNotice && isFallbackTerm && (
                        <Tooltip
                          title="集計対象月が未登録のため、暫定で月初〜月末を表示しています。"
                          arrow
                          placement="top"
                        >
                          <Box
                            component="span"
                            aria-label="集計対象月が未登録のため、暫定で月初〜月末を表示しています。"
                            sx={{
                              display: "inline-flex",
                              alignItems: "center",
                              color: "error.main",
                              lineHeight: 1,
                              cursor: "help",
                            }}
                          >
                            <ErrorIcon fontSize="small" />
                          </Box>
                        </Tooltip>
                      )}
                      <span>{term.label}</span>
                    </Stack>
                  }
                  variant="outlined"
                  sx={{
                    bgcolor: alpha(term.color, 0.06),
                    color: term.color,
                    borderColor: alpha(term.color, 0.5),
                    borderStyle: "solid",
                    borderWidth: 1,
                  }}
                />
              );
            })}
          </Stack>
          {showCloseDateError && (
            <Typography variant="caption" color="error">
              集計対象月の取得に失敗したため、暫定の期間で表示しています。
            </Typography>
          )}
        </Stack>
      </Stack>

      <div
        className={`mb-1 grid grid-cols-7 ${
          simple ? "gap-1" : "gap-3 lg:gap-2.5"
        }`}
      >
        {DAYS_OF_WEEK.map((label, index) => (
          <Typography
            key={label}
            variant="subtitle2"
            align="center"
            sx={{
              color:
                index === 0
                  ? "error.main"
                  : index === 6
                    ? "info.main"
                    : "text.secondary",
            }}
          >
            {label}
          </Typography>
        ))}
      </div>

      <Stack spacing={simple ? 0 : 1.5}>
        {weeks.map((week, weekIndex) => (
          <CalendarWeek
            key={`week-${weekIndex}`}
            week={week}
            simple={simple}
            resolvedCurrentMonth={resolvedCurrentMonth}
            selectedDate={selectedDate}
            attendanceMap={attendanceMap}
            staff={staff}
            holidayCalendars={holidayCalendars}
            companyHolidayCalendars={companyHolidayCalendars}
            monthlyTerms={monthlyTerms}
            handleDayClick={handleDayClick}
            onOpenInRightPanel={onOpenInRightPanel}
          />
        ))}
      </Stack>
    </div>
  );
}
