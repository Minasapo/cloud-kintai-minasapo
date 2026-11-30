import type { StaffType } from "@entities/staff/model/useStaffs/useStaffs";
import type dayjs from "dayjs";
import type { Dispatch, SetStateAction } from "react";

export type Inputs = {
  startDate: dayjs.Dayjs | undefined;
  endDate: dayjs.Dayjs | undefined;
  staffs: StaffType[];
};

export type CloseDateItem = {
  closeDate: string;
  startDate: string;
  endDate: string;
};

export type PeriodSelectionMode = "customRange" | "closeMonth";

export type PeriodSelectionState = {
  closeDates: CloseDateItem[];
  closeMonthSelectLabelId: string;
  selectedCloseDate: string;
  selectedPeriodMode: PeriodSelectionMode;
  setSelectedPeriodMode: Dispatch<SetStateAction<PeriodSelectionMode>>;
  startDate: string;
  endDate: string;
  setStartDate: Dispatch<SetStateAction<string>>;
  setEndDate: Dispatch<SetStateAction<string>>;
};

export type StaffSelectionState = {
  staffs: StaffType[];
  selectedStaff: StaffType[];
  setSelectedStaff: Dispatch<SetStateAction<StaffType[]>>;
};

export type DownloadActions = {
  onDetailDownload: () => void;
  onAggregateDownload: () => void;
  detailDownloadDisabled: boolean;
  aggregateDownloadDisabled: boolean;
};
