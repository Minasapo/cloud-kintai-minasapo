import {
  createMonthSearchParams,
  MONTH_QUERY_KEY,
} from "@shared/lib/monthQuery";
import dayjs from "dayjs";
import { useCallback, useMemo } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

function buildAttendanceListPath(
  searchParams: URLSearchParams,
  targetStaffId: string | undefined,
): string {
  const month = searchParams.get(MONTH_QUERY_KEY);
  const basePath = targetStaffId
    ? `/admin/staff/${targetStaffId}/attendance`
    : "/admin/attendances";
  if (!month) {
    return basePath;
  }
  return `${basePath}?${createMonthSearchParams(month).toString()}`;
}

export const useAttendanceEditorNavigation = () => {
  const { targetWorkDate, staffId: targetStaffId } = useParams();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const attendanceListPath = useMemo(
    () => buildAttendanceListPath(searchParams, targetStaffId),
    [searchParams, targetStaffId],
  );

  const handleMonthChange = useCallback(
    (nextMonth: ReturnType<typeof dayjs>) => {
      const normalizedMonth = nextMonth.startOf("month");
      const nextParams = new URLSearchParams(searchParams);
      nextParams.set(MONTH_QUERY_KEY, normalizedMonth.format("YYYY-MM"));
      // Navigate to the first day of the month, preserving staffId
      const firstDayOfMonth = normalizedMonth.format("YYYY-MM-DD");
      if (targetStaffId) {
        navigate(
          `/admin/attendances/edit/${firstDayOfMonth}/${targetStaffId}?${nextParams.toString()}`,
        );
      } else {
        navigate(
          `/attendance/${firstDayOfMonth}/edit?${nextParams.toString()}`,
        );
      }
    },
    [searchParams, navigate, targetStaffId],
  );

  const buildCalendarNavigatePath = useCallback(
    (formattedWorkDate: string) => {
      const nextParams = new URLSearchParams(searchParams);
      const selectedWorkDate = dayjs(formattedWorkDate);
      nextParams.set("month", selectedWorkDate.format("YYYY-MM"));
      if (targetStaffId) {
        return `/admin/attendances/edit/${formattedWorkDate}/${targetStaffId}?${nextParams.toString()}`;
      }
      return `/attendance/${formattedWorkDate}/edit?${nextParams.toString()}`;
    },
    [searchParams, targetStaffId],
  );

  return {
    attendanceListPath,
    handleMonthChange,
    buildCalendarNavigatePath,
    targetStaffId,
    targetWorkDate,
    searchParams,
  };
};
