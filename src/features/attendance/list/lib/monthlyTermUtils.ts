import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import {
  getMonthDateRange,
  getOverlappingCloseDateRanges,
} from "@entities/attendance/lib/closeDateRangeUtils";
import { CloseDate } from "@shared/api/graphql/types";
import { Dayjs } from "dayjs";

export type MonthTerm = {
  start: Dayjs;
  end: Dayjs;
  source: "closeDate" | "fallback";
  label: string;
  color: string;
};

type ResolveTermForDayParams = {
  date: Dayjs;
  monthlyTerms: MonthTerm[];
  allowTermHighlight: boolean;
};

export const resolveTermForDay = ({
  date,
  monthlyTerms,
  allowTermHighlight,
}: ResolveTermForDayParams) => {
  const termsForDay = monthlyTerms.filter(
    (term) =>
      !date.isBefore(term.start, "day") && !date.isAfter(term.end, "day"),
  );

  if (!allowTermHighlight) {
    return {
      termsForDay,
      primaryTerm: undefined,
      hasOverlap: false,
    };
  }

  return {
    termsForDay,
    primaryTerm: termsForDay[0],
    hasOverlap: termsForDay.length > 1,
  };
};

/**
 * モバイル向けのラベルフォーマット
 */
const formatMobileTermLabel = (start: Dayjs, end: Dayjs) => {
  const useYear = start.year() !== end.year();
  const format = useYear ? "YY/M/D" : "M/D";
  return `${start.format(format)}〜${end.format(format)}`;
};

/**
 * デスクトップ向けのラベルフォーマット
 */
const formatDesktopTermLabel = (start: Dayjs, end: Dayjs) => {
  return `${start.format(AttendanceDate.DisplayFormat)} 〜 ${end.format(
    AttendanceDate.DisplayFormat
  )}`;
};

/**
 * 集計対象月の表示期間（マンスリーターム）を解決する
 */
export const resolveMonthlyTerms = (
  currentMonth: Dayjs,
  closeDates: CloseDate[] = [],
  palette: string[],
  variant: "desktop" | "mobile" = "desktop"
): MonthTerm[] => {
  const { monthStart, monthEnd } = getMonthDateRange(currentMonth);

  const formatLabel = variant === "mobile" ? formatMobileTermLabel : formatDesktopTermLabel;

  const fallback: MonthTerm = {
    start: monthStart,
    end: monthEnd,
    source: "fallback",
    label: formatLabel(monthStart, monthEnd),
    color: palette[0] ?? "rgb(144 202 249)",
  };

  const terms = getOverlappingCloseDateRanges(currentMonth, closeDates)
    .toSorted((a, b) => a.start.valueOf() - b.start.valueOf())
    .map(
      ({ start, end }, index): MonthTerm => ({
        start: start.startOf("day"),
        end: end.startOf("day"),
        source: "closeDate",
        label: formatLabel(start, end),
        color: palette[index % palette.length] ?? palette[0] ?? "rgb(144 202 249)",
      })
    );

  if (terms.length === 0) return [fallback];
  return terms;
};
