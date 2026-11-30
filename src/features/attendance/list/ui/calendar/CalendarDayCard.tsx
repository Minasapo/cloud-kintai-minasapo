import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import { AttendanceStatus } from "@entities/attendance/lib/AttendanceState";
import AttendanceStatusChip from "@entities/attendance/ui/AttendanceStatusChip";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";
import OpenInNewOutlinedIcon from "@mui/icons-material/OpenInNewOutlined";
import PendingIcon from "@mui/icons-material/Pending";
import { Box, Stack, styled, Tooltip, Typography } from "@mui/material";
import { alpha, useTheme } from "@mui/material/styles";
import {
  Attendance,
  CompanyHolidayCalendar,
  HolidayCalendar,
  Staff,
} from "@shared/api/graphql/types";
import { PANEL_HEIGHTS } from "@shared/config/uiDimensions";
import { AppIconButton } from "@shared/ui/button";
import { Dayjs } from "dayjs";

import {
  buildHolidayLabels,
  formatTimeRange,
  getCalendarDaySurfaceState,
  getHolidayNames,
  getNetWorkingHours,
  getStatus,
  getTotalRestHours,
} from "../../lib/attendanceStatusUtils";
import { MonthTerm, resolveTermForDay } from "../../lib/monthlyTermUtils";
import { CalendarDayInteractionProps } from "./types";

type CalendarDayCardProps = CalendarDayInteractionProps & {
  date: Dayjs;
  resolvedCurrentMonth: Dayjs;
  selectedDate?: Dayjs | null;
  attendance: Attendance | undefined;
  staff: Staff | null | undefined;
  holidayCalendars: HolidayCalendar[];
  companyHolidayCalendars: CompanyHolidayCalendar[];
  monthlyTerms: MonthTerm[];
};

export function CalendarDayCard({
  date,
  resolvedCurrentMonth,
  selectedDate,
  attendance,
  staff,
  holidayCalendars,
  companyHolidayCalendars,
  monthlyTerms,
  handleDayClick,
  onOpenInRightPanel,
}: CalendarDayCardProps) {
  const theme = useTheme();
  const workDate = date.format(AttendanceDate.DataFormat);
  const status = getStatus(
    attendance,
    staff,
    holidayCalendars,
    companyHolidayCalendars,
    date,
  );
  const netHours = getNetWorkingHours(attendance);
  const totalRestHours = getTotalRestHours(attendance);
  const timeRangeLabel = attendance ? formatTimeRange(attendance) : undefined;
  const daySurfaceState = getCalendarDaySurfaceState({
    date,
    staff,
    holidayCalendars,
    companyHolidayCalendars,
  });
  const { isToday, holidayLike, isWeekend } = daySurfaceState;
  const isCurrentMonth = date.isSame(resolvedCurrentMonth, "month");
  const isSelected = Boolean(selectedDate && date.isSame(selectedDate, "day"));
  const { holidayName, companyHolidayName } = getHolidayNames(
    date,
    holidayCalendars,
    companyHolidayCalendars,
  );
  const holidayLabels = buildHolidayLabels({
    holidayName,
    companyHolidayName,
    attendance,
  });
  const allowTermHighlight =
    staff?.workType === "shift" ? true : !holidayLike && !isWeekend;
  const { primaryTerm, hasOverlap } = resolveTermForDay({
    date,
    monthlyTerms,
    allowTermHighlight,
  });
  const termBackground = primaryTerm
    ? alpha(primaryTerm.color, 0.08)
    : undefined;
  const termBorder = primaryTerm
    ? `3px solid ${alpha(primaryTerm.color, 0.35)}`
    : undefined;

  return (
    <DayCell
      key={workDate}
      onClick={() => handleDayClick(date)}
      sx={{
        backgroundColor: isSelected
          ? alpha(theme.palette.success.main, 0.13)
          : termBackground
            ? termBackground
            : isToday
              ? alpha(theme.palette.success.main, 0.08)
              : holidayLike
                ? alpha(theme.palette.warning.main, 0.08)
                : "rgba(255,255,255,0.92)",
        border: isSelected
          ? `2px solid ${theme.palette.success.main}`
          : `1px solid rgba(148, 163, 184, 0.14)`,
        opacity: isCurrentMonth ? 1 : 0.4,
        borderLeft: termBorder,
      }}
    >
      {hasOverlap && primaryTerm && (
        <Box
          sx={{
            position: "absolute",
            top: 6,
            right: 6,
            width: 10,
            height: 10,
            borderRadius: "50%",
            bgcolor: alpha(primaryTerm.color, 0.9),
            border: `1px solid ${alpha(theme.palette.common.white, 0.9)}`,
          }}
        />
      )}
      <Stack direction="row" justifyContent="space-between" alignItems="center">
        <Typography variant="subtitle1" sx={{ fontWeight: "bold" }}>
          {date.date()}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
          {onOpenInRightPanel && attendance && (
            <AppIconButton
              size="sm"
              aria-label="右側で開く"
              tooltip="右側で開く"
              onClick={(e) => {
                e.stopPropagation();
                onOpenInRightPanel(attendance, date);
              }}
            >
              <OpenInNewOutlinedIcon sx={{ fontSize: "16px" }} />
            </AppIconButton>
          )}
          {status === AttendanceStatus.Error ? (
            <Tooltip title="打刻漏れや休憩時間の不整合など、勤怠データに不備があります。日付を開いて内容を確認してください。">
              <Box
                component="span"
                sx={{ display: "inline-flex", alignItems: "center" }}
                aria-label="勤怠エラー詳細"
              >
                <ErrorIcon color="error" fontSize="small" />
              </Box>
            </Tooltip>
          ) : status === AttendanceStatus.Ok ? (
            <Tooltip title="勤怠データは正常です。">
              <Box
                component="span"
                sx={{ display: "inline-flex", alignItems: "center" }}
                aria-label="勤怠正常"
              >
                <CheckCircleIcon color="success" fontSize="small" />
              </Box>
            </Tooltip>
          ) : status === AttendanceStatus.Requesting ? (
            <Tooltip title="申請中です。承認されるまで反映されません。">
              <Box
                component="span"
                sx={{ display: "inline-flex", alignItems: "center" }}
                aria-label="勤怠申請中"
              >
                <PendingIcon color="warning" fontSize="small" />
              </Box>
            </Tooltip>
          ) : (
            <AttendanceStatusChip status={status} />
          )}
        </Box>
      </Stack>
      {timeRangeLabel && (
        <Typography variant="caption" color="text.secondary" noWrap>
          {timeRangeLabel}
        </Typography>
      )}
      {attendance?.paidHolidayFlag ? (
        <Typography variant="body2" sx={{ fontWeight: "bold" }}>
          有給休暇
        </Typography>
      ) : (
        netHours > 0 && (
          <Typography variant="body2" sx={{ fontWeight: "bold" }}>
            {`${netHours.toFixed(1)}h`}
          </Typography>
        )
      )}
      {attendance && !attendance.paidHolidayFlag && totalRestHours > 0 && (
        <Typography variant="caption" color="text.secondary">
          {`休憩 ${totalRestHours.toFixed(1)}h`}
        </Typography>
      )}
      {holidayLabels.map((label) => (
        <Typography
          key={label}
          variant="caption"
          color="error.main"
          sx={{ fontWeight: "bold" }}
        >
          {label}
        </Typography>
      ))}
    </DayCell>
  );
}

const DayCell = styled(Box)(({ theme }) => ({
  minHeight: PANEL_HEIGHTS.CALENDAR_MIN,
  borderRadius: 18,
  padding: theme.spacing(1.5),
  border: `1px solid rgba(148, 163, 184, 0.14)`,
  display: "flex",
  flexDirection: "column",
  gap: theme.spacing(1),
  transition: "background-color 0.2s ease",
  cursor: "pointer",
  position: "relative",
  overflow: "hidden",
  "&:hover": {
    backgroundColor: alpha(theme.palette.success.main, 0.07),
  },
  [theme.breakpoints.down("lg")]: {
    minHeight: 110,
    padding: theme.spacing(1),
  },
}));
