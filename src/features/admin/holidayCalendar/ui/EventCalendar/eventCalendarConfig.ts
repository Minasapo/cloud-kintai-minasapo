import {
  type UpdateEventCalendarPayload,
} from "@entities/calendar/api/calendarApi";
import {
  buildVersionOrUpdatedAtCondition,
  getNextVersion,
} from "@shared/api/graphql/concurrency";
import { EventCalendar } from "@shared/api/graphql/types";

export const eventCalendarConfig = {
  loggerName: "EventCalendarList",
  nameFilterLabel: "イベント名で検索",
  filterIdPrefix: "event",
  actionRowAlignItems: "center" as const,
  yearRange: 7,
  yearOffset: 5,
  initialRowsPerPage: 20,
};

export function buildEventCalendarUpdatePayload(
  item: EventCalendar,
): UpdateEventCalendarPayload {
  return {
    input: {
      id: item.id,
      eventDate: item.eventDate,
      name: item.name,
      description: item.description ?? undefined,
      version: getNextVersion(item.version),
    },
    condition: buildVersionOrUpdatedAtCondition(item.version, item.updatedAt),
  };
}
