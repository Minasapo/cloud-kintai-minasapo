import { AttendanceChangeRequest } from "@shared/api/graphql/types";
import { useMemo } from "react";

type UseAttendanceEditorFiltersParams = {
  attendance:
    | {
        changeRequests?: (AttendanceChangeRequest | null)[] | null;
      }
    | null
    | undefined;
};

export const useAttendanceEditorFilters = ({
  attendance,
}: UseAttendanceEditorFiltersParams) => {
  const changeRequests = useMemo(() => {
    const requests = attendance?.changeRequests;
    if (!requests) return [];
    return requests
      .filter((item): item is AttendanceChangeRequest => item !== null)
      .filter((item) => !item.completed);
  }, [attendance?.changeRequests]);

  return {
    changeRequests,
  };
};
