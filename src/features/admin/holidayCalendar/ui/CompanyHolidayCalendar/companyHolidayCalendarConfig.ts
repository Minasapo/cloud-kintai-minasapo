import {
  type UpdateCompanyHolidayCalendarPayload,
} from "@entities/calendar/api/calendarApi";
import {
  buildVersionOrUpdatedAtCondition,
  getNextVersion,
} from "@shared/api/graphql/concurrency";
import { CompanyHolidayCalendar } from "@shared/api/graphql/types";

export const companyHolidayCalendarConfig = {
  loggerName: "CompanyHolidayCalendarList",
  nameFilterLabel: "休日名で検索",
  filterIdPrefix: "company",
  yearRange: 5,
  yearOffset: 4,
  initialRowsPerPage: 20,
};

export function buildCompanyHolidayCalendarUpdatePayload(
  item: CompanyHolidayCalendar,
): UpdateCompanyHolidayCalendarPayload {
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
