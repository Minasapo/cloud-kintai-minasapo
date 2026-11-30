import dayjs, { type Dayjs } from "dayjs";

import { formatISOToTimeOrEmpty } from "./timeConverter";

export const DATE_FORMAT = {
  ISO_DATE: "YYYY-MM-DD",
  ISO_MONTH: "YYYY-MM",
  TIME_HM: "HH:mm",
  DISPLAY_DATE: "YYYY/MM/DD",
  DISPLAY_DATETIME: "YYYY/MM/DD HH:mm",
  JP_MONTH: "YYYY年M月",
  JP_MONTH_PADDED: "YYYY年MM月",
  MD_SHORT: "M/D",
} as const;

export function formatIsoDate(value: Dayjs) {
  return value.format(DATE_FORMAT.ISO_DATE);
}

export function formatMonthKey(value: Dayjs) {
  return value.format(DATE_FORMAT.ISO_MONTH);
}

export function formatTimeHm(value: Dayjs) {
  return value.format(DATE_FORMAT.TIME_HM);
}

export function formatJpMonth(value: Dayjs, padded = false) {
  return value.format(padded ? DATE_FORMAT.JP_MONTH_PADDED : DATE_FORMAT.JP_MONTH);
}

export function formatDateSlash(d?: string | null) {
  if (!d) return "";
  return d.replace(/-/g, "/");
}

export function isoDateFromTimestamp(ts?: string | null) {
  if (!ts) return "";
  return ts.split("T")[0];
}

export function formatDateTimeReadable(
  value?: string | null,
  emptyValueFallback = "",
) {
  if (!value) return emptyValueFallback;
  const parsed = dayjs(value);
  if (!parsed.isValid()) return value;
  return parsed.format(DATE_FORMAT.DISPLAY_DATETIME);
}

type FormatISOTimeRangeOptions = {
  separator?: string;
  emptyLabel?: string;
  missingTimeLabel?: string;
  emptyAsUndefined?: boolean;
};

export function formatISOTimeRange(
  startTime?: string | null,
  endTime?: string | null,
  options: FormatISOTimeRangeOptions = {},
): string | undefined {
  const {
    separator = " 〜 ",
    emptyLabel = "--:--",
    missingTimeLabel = "--:--",
    emptyAsUndefined = false,
  } = options;

  if (!startTime && !endTime) {
    return emptyAsUndefined ? undefined : emptyLabel;
  }

  const start = formatISOToTimeOrEmpty(startTime) || missingTimeLabel;
  const end = formatISOToTimeOrEmpty(endTime) || missingTimeLabel;
  return `${start}${separator}${end}`.trim();
}

export function formatRelativeDateTime(value?: string | null, now?: Dayjs) {
  if (!value) return "";

  const parsed = dayjs(value);
  if (!parsed.isValid()) return value;

  const current = now ?? dayjs();
  const elapsedSeconds = current.diff(parsed, "second");

  if (elapsedSeconds <= 0) {
    return "今";
  }
  if (elapsedSeconds < 60) {
    return `${elapsedSeconds}秒前`;
  }

  const elapsedMinutes = current.diff(parsed, "minute");
  if (elapsedMinutes < 60) {
    return `${elapsedMinutes}分前`;
  }

  const dayDiff = current.startOf("day").diff(parsed.startOf("day"), "day");
  if (dayDiff === 1) {
    return "昨日";
  }
  if (dayDiff >= 2 && dayDiff <= 6) {
    return `${dayDiff}日前`;
  }
  if (dayDiff >= 7) {
    if (current.year() === parsed.year()) {
      return parsed.format(DATE_FORMAT.MD_SHORT);
    }
    return parsed.format(DATE_FORMAT.DISPLAY_DATE);
  }

  const elapsedHours = current.diff(parsed, "hour");
  if (elapsedHours < 24) {
    return `${elapsedHours}時間前`;
  }
  return parsed.format(DATE_FORMAT.DISPLAY_DATE);
}
