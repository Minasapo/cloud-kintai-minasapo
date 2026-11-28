import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import type { CloseDate } from "@shared/api/graphql/types";
import dayjs from "dayjs";

export type CloseDateAdjustmentDirection = "previous" | "next";

export type JobTermPreviewItem = {
  closeMonth: dayjs.Dayjs;
  startDate: dayjs.Dayjs;
  endDate: dayjs.Dayjs;
  baseEndDate: dayjs.Dayjs;
  adjustmentReason?: string;
  isDuplicate: boolean;
};

type NonWorkingDayOptions = {
  considerWeekend: boolean;
  considerHolidayCalendar: boolean;
  considerCompanyHolidayCalendar: boolean;
  holidaySet: ReadonlySet<string>;
  companyHolidaySet: ReadonlySet<string>;
};

type BuildJobTermPreviewsOptions = NonWorkingDayOptions & {
  startMonth: dayjs.Dayjs | null;
  closingDay: number | null;
  monthCount: number | null;
  adjustDirection: CloseDateAdjustmentDirection;
  existingCloseDates: Pick<CloseDate, "closeDate">[];
};

export function getNonWorkingDayReasons(
  date: dayjs.Dayjs,
  {
    considerWeekend,
    considerHolidayCalendar,
    considerCompanyHolidayCalendar,
    holidaySet,
    companyHolidaySet,
  }: NonWorkingDayOptions,
): string[] {
  const reasons: string[] = [];
  if (considerWeekend) {
    const day = date.day();
    if (day === 0 || day === 6) {
      reasons.push("土日");
    }
  }
  const key = date.format(AttendanceDate.DataFormat);
  if (considerHolidayCalendar && holidaySet.has(key)) {
    reasons.push("休日カレンダー");
  }
  if (considerCompanyHolidayCalendar && companyHolidaySet.has(key)) {
    reasons.push("会社休日カレンダー");
  }
  return reasons;
}

export function adjustJobTermCloseDate(
  target: dayjs.Dayjs,
  options: NonWorkingDayOptions & {
    adjustDirection: CloseDateAdjustmentDirection;
  },
): { adjusted: dayjs.Dayjs; lastReasons: string[] } {
  let current = target;
  let lastReasons: string[] = [];
  let steps = 0;
  while (true) {
    const reasons = getNonWorkingDayReasons(current, options);
    if (reasons.length === 0) break;
    lastReasons = reasons;
    current =
      options.adjustDirection === "previous"
        ? current.subtract(1, "day")
        : current.add(1, "day");
    steps += 1;
    if (steps > 90) break;
  }
  return { adjusted: current, lastReasons };
}

export function buildJobTermPreviews({
  startMonth,
  closingDay,
  monthCount,
  adjustDirection,
  existingCloseDates,
  ...nonWorkingDayOptions
}: BuildJobTermPreviewsOptions): JobTermPreviewItem[] {
  if (!startMonth || !closingDay || !monthCount) return [];

  const startOfMonth = startMonth.startOf("month");
  const existingMonthKeys = new Set(
    existingCloseDates.map((closeDate) =>
      dayjs(closeDate.closeDate).format("YYYY-MM"),
    ),
  );
  const baseItems = Array.from({ length: monthCount }).map((_, index) => {
    const closeMonth = startOfMonth.add(index, "month");
    const endDay = Math.min(closingDay, closeMonth.daysInMonth());
    const baseEndDate = closeMonth.date(endDay);
    const { adjusted: endDate, lastReasons } = adjustJobTermCloseDate(
      baseEndDate,
      { adjustDirection, ...nonWorkingDayOptions },
    );
    const startDate = endDate.subtract(1, "month").add(1, "day");
    const isDuplicate = existingMonthKeys.has(closeMonth.format("YYYY-MM"));
    const adjustmentReason = endDate.isSame(baseEndDate, "day")
      ? undefined
      : `${lastReasons.join("・")}のため${adjustDirection === "previous" ? "前倒し" : "後ろ倒し"}`;
    return {
      closeMonth,
      startDate,
      endDate,
      baseEndDate,
      adjustmentReason,
      isDuplicate,
    };
  });

  return baseItems.reduce<JobTermPreviewItem[]>((acc, current, index) => {
    if (index === 0) return [current];
    const prev = acc[index - 1];
    const desiredStart = prev.endDate.add(1, "day");
    if (current.startDate.isAfter(desiredStart, "day")) {
      const slideDays = current.startDate.diff(desiredStart, "day");
      acc.push({
        ...current,
        startDate: desiredStart,
        adjustmentReason: current.adjustmentReason
          ? `${current.adjustmentReason} / 前月前倒し分${slideDays}日開始日スライド`
          : `前月前倒し分${slideDays}日開始日スライド`,
      });
      return acc;
    }
    acc.push(current);
    return acc;
  }, []);
}
