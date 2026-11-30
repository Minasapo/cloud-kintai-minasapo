import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import type { StaffType } from "@entities/staff/model/useStaffs/useStaffs";
import dayjs from "dayjs";
import { useMemo, useState } from "react";

import type { CloseDateItem, PeriodSelectionMode } from "./types";

export const formatInputDate = (value: dayjs.Dayjs) => value.format("YYYY-MM-DD");

export function useDownloadFormState(closeDates: CloseDateItem[]) {
  const [selectedStaff, setSelectedStaff] = useState<StaffType[]>([]);
  const [selectedPeriodMode, setSelectedPeriodMode] =
    useState<PeriodSelectionMode>("customRange");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const workDates = useMemo(() => {
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    if (!start.isValid() || !end.isValid() || start.isAfter(end)) {
      return [];
    }

    const dates: string[] = [];
    let date = start;
    while (date.isBefore(end) || date.isSame(end, "day")) {
      dates.push(date.format(AttendanceDate.DataFormat));
      date = date.add(1, "day");
    }
    return dates;
  }, [startDate, endDate]);

  const selectedCloseDate = useMemo(() => {
    const matched = closeDates.find(
      (closeDate) =>
        formatInputDate(dayjs(closeDate.startDate)) === startDate &&
        formatInputDate(dayjs(closeDate.endDate)) === endDate,
    );
    return matched?.closeDate ?? "";
  }, [closeDates, endDate, startDate]);

  return {
    selectedStaff,
    setSelectedStaff,
    selectedPeriodMode,
    setSelectedPeriodMode,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    workDates,
    selectedCloseDate,
  };
}
