import { AuthContext } from "@app/providers/auth/AuthContext";
import { useOvertimeRequest } from "@entities/attendance/hooks/useOvertimeRequest";
import { collectAttendanceErrorMessages } from "@entities/attendance/validation/collectErrorMessages";
import { useCalendars } from "@entities/calendar/model/useCalendars";
import { useAttendanceEditForm } from "@features/attendance/edit/model/useAttendanceEditForm";
import { useAttendanceSubmit } from "@features/attendance/edit/model/useAttendanceSubmit";
import { Logger } from "@shared/lib/logger";
import {
  MONTH_QUERY_KEY,
} from "@shared/lib/monthQuery";
import dayjs from "dayjs";
import { useContext, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAttendanceRecord } from "../model/useAttendanceRecord";
import { useAttendanceEditorDerivedFlags } from "./useAttendanceEditorDerivedFlags";
import { useAttendanceEditorFilters } from "./useAttendanceEditorFilters";
import { useAttendanceEditorHandlers } from "./useAttendanceEditorHandlers";
import { useAttendanceEditorLoadingState } from "./useAttendanceEditorLoadingState";
import { useAttendanceEditorNavigation } from "./useAttendanceEditorNavigation";
import { useAttendanceEditorTimeSummary } from "./useAttendanceEditorTimeSummary";
import { useAttendanceMutations } from "./useAttendanceMutations";
import { useOvertimeError } from "./useOvertimeError";

type UseAttendanceEditorStateParams = {
  readOnly?: boolean;
};

function createAttendanceEditorLogger(): Logger {
  return new Logger(
    "AttendanceEditor",
    import.meta.env.DEV ? "DEBUG" : "ERROR",
  );
}

// eslint-disable-next-line max-lines-per-function
export const useAttendanceEditorState = ({
  readOnly,
}: UseAttendanceEditorStateParams) => {
  // Derived flags from config
  const {
    appConfigLoading,
    appConfig,
    getLunchRestStartTime,
    getLunchRestEndTime,
    getHourlyPaidHolidayEnabled,
    getSpecialHolidayEnabled,
    getStartTime,
    getEndTime,
    getAbsentEnabled,
  } = useAttendanceEditorDerivedFlags();

  const { cognitoUser: currentUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const { holidayCalendars, companyHolidayCalendars } = useCalendars();
  const { handleUpdateAttendance, handleCreateAttendance } =
    useAttendanceMutations();
  const [highlightStartTime, setHighlightStartTime] = useState(false);

  // Form state
  const {
    register,
    control,
    setValue,
    getValues,
    watch,
    handleSubmit,
    reset,
    errors,
    isDirty,
    isValid,
    isSubmitting,
    restFields,
    restRemove,
    restAppend,
    restUpdate,
    restReplace,
    hourlyPaidHolidayTimeFields,
    hourlyPaidHolidayTimeRemove,
    hourlyPaidHolidayTimeAppend,
    hourlyPaidHolidayTimeUpdate,
    hourlyPaidHolidayTimeReplace,
    submitErrorMessage,
    setSubmitError,
    clearSubmitError,
  } = useAttendanceEditForm();

  // Navigation and routing
  const {
    attendanceListPath,
    handleMonthChange: handleMonthChangeFromNav,
    buildCalendarNavigatePath,
    targetStaffId,
    targetWorkDate,
    searchParams,
  } = useAttendanceEditorNavigation();

  // Attendance record data
  const {
    attendance,
    staff,
    workDate,
    historiesLoading,
    sortedHistories,
    historyIndex,
    setHistoryIndex,
    applyHistory,
    hasAttendanceFetched,
  } = useAttendanceRecord({
    targetStaffId,
    targetWorkDate,
    readOnly,
    setValue,
    reset,
    restReplace,
    hourlyPaidHolidayTimeReplace,
  });

  // Calendar month management - depends on workDate from useAttendanceRecord
  const currentMonth = useMemo(() => {
    if (workDate) {
      return workDate.startOf("month");
    }
    const monthFromParams = searchParams.get(MONTH_QUERY_KEY);
    if (monthFromParams) {
      return dayjs(monthFromParams).startOf("month");
    }
    return dayjs().startOf("month");
  }, [workDate, searchParams]);

  // Loading states
  const {
    staffsLoading,
    staffsError,
    closeDates,
    closeDatesLoading,
    closeDatesError,
  } = useAttendanceEditorLoadingState({
    appConfigLoading,
    hasAttendanceFetched,
  });

  // Change requests filtering
  const { changeRequests } = useAttendanceEditorFilters({ attendance });

  // Time summary
  const {
    watchedEndTime,
    totalProductionTime,
    totalHourlyPaidHolidayTime,
    isOnBreak,
  } = useAttendanceEditorTimeSummary(watch);

  // Error messages
  const errorMessages = useMemo(
    () => collectAttendanceErrorMessages(errors),
    [errors],
  );

  // Overtime request and error
  const { overtimeRequestEndTime, hasOvertimeRequest } = useOvertimeRequest({
    staffId: staff?.id ?? targetStaffId ?? null,
    workDate: workDate ? workDate.format("YYYY-MM-DD") : null,
    isAuthenticated: !!currentUser,
  });

  const overtimeError = useOvertimeError({
    watchedEndTime,
    appConfig,
    configEndTime: getEndTime(),
    overtimeRequestEndTime,
    hasOvertimeRequest,
  });

  // Handlers
  const logger = createAttendanceEditorLogger();

  const {
    handleAbsentFlagChange,
    handleSpecialHolidayFlagChange,
    handleGoDirectlyChange,
    dialog,
    runWithoutGuard,
  } = useAttendanceEditorHandlers({
    getValues,
    setValue,
    getStartTime,
    getEndTime,
    getLunchRestStartTime,
    getLunchRestEndTime,
    targetWorkDate,
    attendanceWorkDate: attendance?.workDate,
    workDate,
    restReplace,
    hourlyPaidHolidayTimeReplace,
    setHighlightStartTime,
    isDirty,
    isSubmitting,
    logger,
  });

  // Submit handlers
  const { onSubmit, onSubmitWithoutNotification } = useAttendanceSubmit({
    attendance,
    staff,
    currentUserId: currentUser?.id,
    handleUpdateAttendance,
    handleCreateAttendance,
    targetStaffId,
    targetWorkDate,
    getStartTime,
    getEndTime,
    attendanceListPath,
    overtimeError,
    logger,
    navigateToAttendanceList: () =>
      runWithoutGuard(() => navigate(attendanceListPath)),
    setSubmitError,
    clearSubmitError,
  });

  // Wrap the navigation month change to use our currentMonth type
  const handleMonthChange = (nextMonth: ReturnType<typeof dayjs>) => {
    handleMonthChangeFromNav(nextMonth);
  };

  return {
    appConfigLoading,
    staffsLoading,
    hasAttendanceFetched,
    staffSError: staffsError,
    targetStaffId,
    staff,
    workDate,
    attendance,
    onSubmit,
    onSubmitWithoutNotification,
    getValues,
    setValue,
    watch,
    isDirty,
    isValid,
    isSubmitting,
    submitErrorMessage,
    restFields,
    changeRequests,
    restAppend,
    restRemove,
    restUpdate,
    restReplace,
    register,
    control,
    hourlyPaidHolidayTimeFields,
    hourlyPaidHolidayTimeAppend,
    hourlyPaidHolidayTimeRemove,
    hourlyPaidHolidayTimeUpdate,
    hourlyPaidHolidayTimeReplace,
    hourlyPaidHolidayEnabled: getHourlyPaidHolidayEnabled(),
    errorMessages,
    isOnBreak,
    dialog,
    attendanceListPath,
    sortedHistories,
    historyIndex,
    historiesLoading,
    setHistoryIndex,
    applyHistory,
    overtimeError,
    totalProductionTime,
    totalHourlyPaidHolidayTime,
    highlightStartTime,
    handleGoDirectlyChange,
    getAbsentEnabled,
    getSpecialHolidayEnabled,
    getHourlyPaidHolidayEnabled,
    handleAbsentFlagChange,
    handleSpecialHolidayFlagChange,
    handleSubmit,
    handleUpdateAttendance,
    currentMonth,
    handleMonthChange,
    buildCalendarNavigatePath,
    holidayCalendars,
    companyHolidayCalendars,
    closeDates,
    closeDatesLoading,
    closeDatesError,
  };
};
