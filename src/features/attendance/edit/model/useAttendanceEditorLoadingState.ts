import { AuthContext } from "@app/providers/auth/AuthContext";
import useCloseDates from "@entities/attendance/model/useCloseDates";
import { useStaffs } from "@entities/staff/model/useStaffs/useStaffs";
import { useContext } from "react";

type UseAttendanceEditorLoadingStateParams = {
  appConfigLoading: boolean;
  hasAttendanceFetched: boolean;
};

export const useAttendanceEditorLoadingState = ({
  appConfigLoading,
  hasAttendanceFetched,
}: UseAttendanceEditorLoadingStateParams) => {
  const { authStatus } = useContext(AuthContext);
  const isAuthenticated = authStatus === "authenticated";

  const { loading: staffsLoading, error: staffsError } = useStaffs({
    isAuthenticated,
  });

  const {
    closeDates,
    loading: closeDatesLoading,
    error: closeDatesError,
  } = useCloseDates();

  return {
    appConfigLoading,
    staffsLoading,
    hasAttendanceFetched,
    staffsError,
    closeDates,
    closeDatesLoading,
    closeDatesError,
  };
};
