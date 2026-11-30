import { type UpdateAttendanceMutationArg } from "@entities/attendance/api/attendanceApi";
import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import fetchOperationLogs from "@entities/operation-log/model/fetchOperationLogs";
import { AttendanceEditContext } from "@features/attendance/edit/model/AttendanceEditProvider";
import { type AttendanceEditInputs } from "@features/attendance/edit/model/common";
import { AttendanceVacationTabs } from "@features/attendance/edit/ui/components/AttendanceVacationTabs";
import DesktopCalendarView from "@features/attendance/list/ui/DesktopCalendarView";
import {
  type Attendance,
  type AttendanceHistory,
  type CloseDate,
  type CompanyHolidayCalendar,
  type HolidayCalendar,
  type OperationLog,
} from "@shared/api/graphql/types";
import { designTokenVar } from "@shared/designSystem";
import { type Logger } from "@shared/lib/logger";
import {
  createMonthSearchParams,
  MONTH_QUERY_KEY,
} from "@shared/lib/monthQuery";
import GroupContainer from "@shared/ui/group-container/GroupContainer";
import dayjs from "dayjs";
import { useCallback, useContext, useEffect, useState } from "react";
import { type UseFormHandleSubmit } from "react-hook-form";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";

import ChangeRequestDialog from "../ChangeRequestDialog/ChangeRequestDialog";
import RemarksItem from "../items/RemarksItem";
import WorkDateItem from "../items/WorkDateItem";
import MoveDateItem from "../MoveDateItem";
import { AttendanceEditFormSkeleton } from "./AttendanceEditFormSkeleton";
import { AttendanceEditorAdditionalBottomContent } from "./AttendanceEditorAdditionalBottomContent";
import { AttendanceEditorAlerts } from "./AttendanceEditorAlerts";
import { AttendanceEditorEditActions } from "./AttendanceEditorEditActions";
import { AttendanceEditorHeader } from "./AttendanceEditorHeader";
import { AttendanceEditorHistorySidebar } from "./AttendanceEditorHistorySidebar";
import { AttendanceEditorSaveAction } from "./AttendanceEditorSaveAction";
import { AttendanceHistoryChat } from "./AttendanceHistoryChat";

const SAVE_PROGRESS_TRACK = designTokenVar(
  "component.attendanceEditor.saveProgress.trackBackground",
  "#E9F8FA",
);
const SAVE_PROGRESS_INDICATOR = designTokenVar(
  "component.attendanceEditor.saveProgress.indicatorBackground",
  "#44C3D2",
);
const SAVE_PROGRESS_TEXT = designTokenVar(
  "component.attendanceEditor.saveProgress.textColor",
  "#5E726A",
);

type AttendanceEditorBodyProps = {
  dialog: React.ReactNode;
  attendanceListPath: string;
  sortedHistories: AttendanceHistory[];
  historyIndex: number;
  historiesLoading: boolean;
  setHistoryIndex: (idx: number) => void;
  applyHistory: (idx: number) => void;
  logger: Logger;
  overtimeError: string | null;
  totalProductionTime: number;
  totalHourlyPaidHolidayTime: number;
  highlightStartTime: boolean;
  handleGoDirectlyChange?: (checked: boolean) => void;
  getAbsentEnabled: () => boolean;
  getSpecialHolidayEnabled: () => boolean;
  getHourlyPaidHolidayEnabled: () => boolean;
  handleAbsentFlagChange: (checked: boolean) => void;
  handleSpecialHolidayFlagChange: (checked: boolean) => void;
  handleSubmit: UseFormHandleSubmit<AttendanceEditInputs>;
  handleUpdateAttendance: (
    input: UpdateAttendanceMutationArg,
  ) => Promise<Attendance>;
  currentMonth: ReturnType<typeof dayjs>;
  handleMonthChange: (nextMonth: ReturnType<typeof dayjs>) => void;
  buildCalendarNavigatePath: (formattedWorkDate: string) => string;
  holidayCalendars: HolidayCalendar[];
  companyHolidayCalendars: CompanyHolidayCalendar[];
  closeDates: CloseDate[];
  closeDatesLoading: boolean;
  closeDatesError: Error | null;
};

// eslint-disable-next-line max-lines-per-function
export function AttendanceEditorBody({
  dialog,
  attendanceListPath,
  sortedHistories,
  historyIndex,
  historiesLoading,
  setHistoryIndex,
  applyHistory,
  logger,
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
}: AttendanceEditorBodyProps) {
  const {
    workDate,
    attendance,
    staff,
    onSubmit,
    onSubmitWithoutNotification,
    isSubmitting,
    isValid,
    isDirty,
    errorMessages,
    submitErrorMessage,
    changeRequests,
    control,
    setValue,
    getValues,
    restReplace,
    hourlyPaidHolidayTimeReplace,
    hourlyPaidHolidayTimeFields,
    hourlyPaidHolidayTimeAppend,
    readOnly,
  } = useContext(AttendanceEditContext);

  const [vacationTab, setVacationTab] = useState(0);
  const [highlightEndTime, setHighlightEndTime] = useState(false);
  const [operationLogs, setOperationLogs] = useState<OperationLog[]>([]);
  const [operationLogsLoading, setOperationLogsLoading] = useState(false);
  const [operationLogsError, setOperationLogsError] = useState<string | null>(
    null,
  );

  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { staffId: targetStaffId, targetWorkDate } = useParams();

  // Load operation logs when attendance changes
  useEffect(() => {
    if (!attendance?.id) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setOperationLogs([]);
      setOperationLogsError(null);
      return;
    }

    let active = true;
    setOperationLogsLoading(true);
    setOperationLogsError(null);

    const loadLogs = async () => {
      try {
        const items: OperationLog[] = [];
        let nextToken: string | null = null;

        do {
          const response = await fetchOperationLogs({
            filter: {
              resourceKey: {
                eq: `attendance#${attendance.id}`,
              },
            },
            limit: 100,
            nextToken,
          });
          items.push(...response.items);
          nextToken = response.nextToken ?? null;
        } while (nextToken);

        if (active) {
          // Sort by timestamp ascending (oldest first for display)
          items.sort((left, right) => {
            const leftValue = dayjs(left.timestamp ?? left.createdAt).valueOf();
            const rightValue = dayjs(
              right.timestamp ?? right.createdAt,
            ).valueOf();
            return leftValue - rightValue;
          });
          setOperationLogs(items);
          setOperationLogsLoading(false);
        }
      } catch (error) {
        if (active) {
          setOperationLogsError(
            error instanceof Error
              ? error.message
              : "操作ログの読み込みに失敗しました",
          );
          setOperationLogsLoading(false);
        }
      }
    };

    loadLogs();

    return () => {
      active = false;
    };
  }, [attendance?.id]);

  const handleSelectHistory = useCallback(
    (idx: number) => {
      setHistoryIndex(idx);
      try {
        applyHistory(idx);
      } catch (error) {
        logger.debug("Failed to apply attendance history", error);
      }
    },
    [setHistoryIndex, applyHistory, logger],
  );

  const onBackToEdit = readOnly
    ? () => {
        const date = workDate
          ? workDate.format(AttendanceDate.DataFormat)
          : targetWorkDate;
        const sid = targetStaffId;
        if (date && sid) {
          const month = searchParams.get(MONTH_QUERY_KEY);
          const editPath = `/admin/attendances/edit/${date}/${sid}`;
          if (!month) {
            navigate(editPath);
            return;
          }
          navigate(`${editPath}?${createMonthSearchParams(month).toString()}`);
        }
      }
    : undefined;

  return (
    <>
      {dialog}
      <div
        className="flex flex-col gap-2 pb-5"
        data-testid="admin-attendance-editor-root"
      >
        {isSubmitting && (
          <div className="mt-1">
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: SAVE_PROGRESS_TRACK }}
            >
              <div
                className="h-full w-1/3 rounded-full animate-pulse"
                style={{ backgroundColor: SAVE_PROGRESS_INDICATOR }}
              />
            </div>
            <p
              className="mt-1 text-center text-sm"
              style={{ color: SAVE_PROGRESS_TEXT }}
            >
              保存中...
            </p>
          </div>
        )}
        <AttendanceEditorHeader
          workDate={workDate ?? null}
          onBackToAttendanceList={() => {
            navigate(attendanceListPath);
          }}
          readOnly={readOnly}
          currentHistoryCreatedAt={sortedHistories[historyIndex]?.createdAt}
          onBackToEdit={onBackToEdit}
        />
        <div className={readOnly ? "mt-1 flex items-start gap-2" : undefined}>
          {readOnly && (
            <AttendanceEditorHistorySidebar
              historiesLoading={historiesLoading}
              sortedHistories={sortedHistories}
              historyIndex={historyIndex}
              onSelectHistory={handleSelectHistory}
            />
          )}
          <div className="grow">
            <div className="flex flex-col gap-2 px-4">
              <div className="grid w-full gap-4 xl:grid-cols-[420px_minmax(0,1fr)]">
                <div className="min-w-0 flex flex-col gap-2">
                  <DesktopCalendarView
                    currentMonth={currentMonth}
                    selectedDate={workDate ?? dayjs().startOf("day")}
                    navigate={navigate}
                    buildNavigatePath={buildCalendarNavigatePath}
                    attendances={attendance ? [attendance] : []}
                    holidayCalendars={holidayCalendars}
                    companyHolidayCalendars={companyHolidayCalendars}
                    closeDates={closeDates}
                    closeDatesLoading={closeDatesLoading}
                    closeDatesError={closeDatesError}
                    onMonthChange={handleMonthChange}
                    simple
                  />
                  <div
                    style={{
                      flex: 1,
                      height: 0,
                      minHeight: 0,
                      display: "flex",
                      flexDirection: "column",
                    }}
                  >
                    <AttendanceHistoryChat
                      logs={operationLogs}
                      logsLoading={operationLogsLoading}
                      logsError={operationLogsError}
                    />
                  </div>
                </div>
                <div className="flex w-full flex-col gap-2">
                  <AttendanceEditorAlerts
                    errorMessages={errorMessages ?? []}
                    submitErrorMessage={submitErrorMessage}
                    overtimeError={overtimeError}
                    showNoDataAlert={!attendance}
                  />
                  <AttendanceEditorEditActions
                    readOnly={readOnly}
                    setValue={setValue!}
                    restReplace={restReplace!}
                    hourlyPaidHolidayTimeReplace={hourlyPaidHolidayTimeReplace}
                    workDate={workDate ?? null}
                    getValues={getValues!}
                  />
                  <GroupContainer hideAccent hideBorder>
                    <div>
                      <WorkDateItem
                        staffId={targetStaffId}
                        workDate={workDate ?? null}
                        MoveDateItemComponent={MoveDateItem}
                      />
                    </div>
                  </GroupContainer>
                  <AttendanceEditFormSkeleton
                    control={control!}
                    highlightStartTime={highlightStartTime}
                    highlightEndTime={highlightEndTime}
                    onHighlightEndTime={setHighlightEndTime}
                    totalProductionTime={totalProductionTime}
                    totalHourlyPaidHolidayTime={totalHourlyPaidHolidayTime}
                    readOnly={readOnly}
                    changeRequests={changeRequests}
                    onGoDirectlyChange={handleGoDirectlyChange}
                    vacationTabsContent={
                      <AttendanceVacationTabs
                        value={vacationTab}
                        onChange={setVacationTab}
                        control={control!}
                        setValue={setValue!}
                        getValues={getValues!}
                        restReplace={restReplace!}
                        workDateIso={
                          workDate ? workDate.toISOString() : undefined
                        }
                        readOnly={readOnly}
                        changeRequestsLength={changeRequests.length}
                        getAbsentEnabled={getAbsentEnabled}
                        getSpecialHolidayEnabled={getSpecialHolidayEnabled}
                        getHourlyPaidHolidayEnabled={
                          getHourlyPaidHolidayEnabled
                        }
                        handleAbsentFlagChange={handleAbsentFlagChange}
                        handleSpecialHolidayFlagChange={
                          handleSpecialHolidayFlagChange
                        }
                        hourlyPaidHolidayTimeFields={
                          hourlyPaidHolidayTimeFields
                        }
                        hourlyPaidHolidayTimeAppend={
                          hourlyPaidHolidayTimeAppend
                        }
                        staffWorkType={staff?.workType}
                      />
                    }
                    remarksContent={<RemarksItem />}
                    additionalBottomContent={
                      !readOnly ? (
                        <AttendanceEditorAdditionalBottomContent
                          updatedAt={attendance?.updatedAt}
                        />
                      ) : undefined
                    }
                  />
                  <AttendanceEditorSaveAction
                    readOnly={readOnly}
                    onSave={(sendStaffNotification) =>
                      handleSubmit(
                        sendStaffNotification
                          ? onSubmit
                          : (onSubmitWithoutNotification ?? onSubmit),
                      )()
                    }
                    disabled={
                      !isValid || !isDirty || isSubmitting || !!overtimeError
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
        <ChangeRequestDialog
          attendance={attendance ?? null}
          updateAttendance={handleUpdateAttendance}
          staff={staff}
        />
      </div>
    </>
  );
}
