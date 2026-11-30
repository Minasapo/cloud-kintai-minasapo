import { Attendance } from "@shared/api/graphql/types";
import { Dayjs } from "dayjs";

export type OpenInRightPanelHandler = (
  attendance: Attendance | undefined,
  date: Dayjs,
) => void;

export type CalendarDayInteractionProps = {
  handleDayClick: (date: Dayjs) => void;
  onOpenInRightPanel?: OpenInRightPanelHandler;
};
