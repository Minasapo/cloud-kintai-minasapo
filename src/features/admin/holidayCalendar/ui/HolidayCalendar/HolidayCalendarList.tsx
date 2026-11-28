import { useAppDispatchV2 } from "@app/hooks";
import {
  useBulkCreateHolidayCalendarsMutation,
  useCreateHolidayCalendarMutation,
  useDeleteHolidayCalendarMutation,
  useGetHolidayCalendarsQuery,
  useUpdateHolidayCalendarMutation,
} from "@entities/calendar/api/calendarApi";
import { useHolidayCalendarList } from "@features/admin/holidayCalendar/model/useHolidayCalendarList";
import CreatedAtTableCell from "@features/admin/holidayCalendar/ui/components/CreatedAtTableCell";
import HolidayCalendarDelete from "@features/admin/holidayCalendar/ui/components/HolidayCalendarDelete";
import HolidayCalendarListScaffold from "@features/admin/holidayCalendar/ui/components/HolidayCalendarListScaffold";
import HolidayDateTableCell from "@features/admin/holidayCalendar/ui/components/HolidayDateTableCell";
import HolidayNameTableCell from "@features/admin/holidayCalendar/ui/components/HolidayNameTableCell";
import { HolidayCalendar } from "@shared/api/graphql/types";
import { createLogger } from "@shared/lib/logger";
import { pushNotification } from "@shared/lib/store/notificationSlice";
import { ProgressBar } from "@shared/ui/feedback";
import { useCallback, useEffect } from "react";

import * as MESSAGE_CODE from "@/errors";

import { AddHolidayCalendar } from "./AddHolidayCalendar";
import { CSVFilePicker } from "./CSVFilePicker";
import {
  buildHolidayCalendarUpdatePayload,
  holidayCalendarConfig,
} from "./holidayCalendarConfig";
import HolidayCalendarCopy from "./HolidayCalendarCopy";
import HolidayCalendarEdit from "./HolidayCalendarEdit";

const logger = createLogger(holidayCalendarConfig.loggerName);

export default function HolidayCalendarList() {
  const dispatch = useAppDispatchV2();
  const {
    data: holidayCalendars = [],
    isLoading: isHolidayCalendarsLoading,
    isFetching: isHolidayCalendarsFetching,
    error: holidayCalendarsError,
  } = useGetHolidayCalendarsQuery();
  const [createHolidayCalendarMutation] = useCreateHolidayCalendarMutation();
  const [bulkCreateHolidayCalendarsMutation] =
    useBulkCreateHolidayCalendarsMutation();
  const [updateHolidayCalendarMutation] = useUpdateHolidayCalendarMutation();
  const [deleteHolidayCalendarMutation] = useDeleteHolidayCalendarMutation();

  const createHolidayCalendar = useCallback(
    async (input: Parameters<typeof createHolidayCalendarMutation>[0]) =>
      createHolidayCalendarMutation(input).unwrap(),
    [createHolidayCalendarMutation],
  );

  const bulkCreateHolidayCalendar = useCallback(
    async (inputs: Parameters<typeof bulkCreateHolidayCalendarsMutation>[0]) =>
      bulkCreateHolidayCalendarsMutation(inputs).unwrap(),
    [bulkCreateHolidayCalendarsMutation],
  );

  const updateHolidayCalendar = useCallback(
    async (input: HolidayCalendar) =>
      updateHolidayCalendarMutation(
        buildHolidayCalendarUpdatePayload(input),
      ).unwrap(),
    [updateHolidayCalendarMutation],
  );

  const deleteHolidayCalendar = useCallback(
    async (input: Parameters<typeof deleteHolidayCalendarMutation>[0]) => {
      await deleteHolidayCalendarMutation(input).unwrap();
    },
    [deleteHolidayCalendarMutation],
  );

  const calendarLoading = isHolidayCalendarsLoading || isHolidayCalendarsFetching;

  useEffect(() => {
    if (holidayCalendarsError) {
      logger.error(holidayCalendarsError);
      dispatch(
        pushNotification({
          tone: "error",
          message: MESSAGE_CODE.E00001,
        }),
      );
    }
  }, [holidayCalendarsError, dispatch]);

  const {
    page,
    rowsPerPage,
    years,
    selectedYear,
    selectedMonth,
    setSelectedYear,
    setSelectedMonth,
    nameFilter,
    setNameFilter,
    applyYearMonthFilter,
    filtered,
    paginated,
    handleChangePage,
    handleChangeRowsPerPage,
    clearFilters,
  } = useHolidayCalendarList<HolidayCalendar>(holidayCalendars, {
    initialRowsPerPage: holidayCalendarConfig.initialRowsPerPage,
    yearRange: holidayCalendarConfig.yearRange,
    yearOffset: holidayCalendarConfig.yearOffset,
  });

  if (calendarLoading) {
    return <ProgressBar className="w-full" />;
  }

  return (
    <HolidayCalendarListScaffold
      actions={
        <>
          <AddHolidayCalendar
            createHolidayCalendar={createHolidayCalendar}
            bulkCreateHolidayCalendar={bulkCreateHolidayCalendar}
          />
          <CSVFilePicker bulkCreateHolidayCalendar={bulkCreateHolidayCalendar} />
        </>
      }
      paginated={paginated}
      filteredCount={filtered.length}
      page={page}
      rowsPerPage={rowsPerPage}
      years={years}
      selectedYear={selectedYear}
      selectedMonth={selectedMonth}
      onYearChange={(year) => {
        setSelectedYear(year);
        applyYearMonthFilter(year, selectedMonth);
      }}
      onMonthChange={(month) => {
        setSelectedMonth(month);
        applyYearMonthFilter(selectedYear, month);
      }}
      nameFilter={nameFilter}
      onNameFilterChange={setNameFilter}
      onClearFilters={clearFilters}
      onPageChange={handleChangePage}
      onRowsPerPageChange={handleChangeRowsPerPage}
      nameFilterLabel={holidayCalendarConfig.nameFilterLabel}
      filterIdPrefix={holidayCalendarConfig.filterIdPrefix}
      actionRowAlignItems={holidayCalendarConfig.actionRowAlignItems}
      getRowKey={(holidayCalendar, index) => holidayCalendar.id ?? index}
      renderActionButtons={(holidayCalendar) => (
        <>
          <HolidayCalendarEdit
            holidayCalendar={holidayCalendar}
            updateHolidayCalendar={updateHolidayCalendar}
          />
          <HolidayCalendarCopy
            holidayCalendar={holidayCalendar}
            createHolidayCalendar={createHolidayCalendar}
          />
          <HolidayCalendarDelete
            holidayCalendar={holidayCalendar}
            deleteHolidayCalendar={deleteHolidayCalendar}
          />
        </>
      )}
      renderDataCells={(holidayCalendar) => (
        <>
          <HolidayDateTableCell holidayCalendar={holidayCalendar} />
          <HolidayNameTableCell holidayCalendar={holidayCalendar} />
          <CreatedAtTableCell holidayCalendar={holidayCalendar} />
        </>
      )}
    />
  );
}
