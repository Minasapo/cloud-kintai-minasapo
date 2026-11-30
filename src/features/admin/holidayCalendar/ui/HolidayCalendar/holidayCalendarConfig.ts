import {
  type UpdateHolidayCalendarPayload,
} from "@entities/calendar/api/calendarApi";
import {
  buildVersionOrUpdatedAtCondition,
  getNextVersion,
} from "@shared/api/graphql/concurrency";
import { HolidayCalendar } from "@shared/api/graphql/types";

export const holidayCalendarConfig = {
  loggerName: "HolidayCalendarList",
  nameFilterLabel: "休日名で検索",
  filterIdPrefix: "holiday",
  actionRowAlignItems: "center" as const,
  yearRange: 7,
  yearOffset: 5,
  initialRowsPerPage: 20,
};

export function buildHolidayCalendarUpdatePayload(
  item: HolidayCalendar,
): UpdateHolidayCalendarPayload {
  return {
    input: {
      id: item.id,
      holidayDate: item.holidayDate,
      name: item.name,
      version: getNextVersion(item.version),
    },
    condition: buildVersionOrUpdatedAtCondition(item.version, item.updatedAt),
  };
}
