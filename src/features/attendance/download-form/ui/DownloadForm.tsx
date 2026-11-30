import { AuthContext } from "@app/providers/auth/AuthContext";
import useCloseDates from "@entities/attendance/model/useCloseDates";
import { useStaffs } from "@entities/staff/model/useStaffs/useStaffs";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import { STANDARD_PADDING } from "@shared/config/uiDimensions";
import { designTokenVar } from "@shared/designSystem";
import { AppButton } from "@shared/ui/button";
import { useContext, useState } from "react";

import { useAggregateExportAction } from "./AggregateExportButton";
import { useExportAttendancesAction } from "./ExportButton";
import { ExpandedDownloadPanel } from "./steps/ExpandedDownloadPanel";
import type { DownloadActions, PeriodSelectionState, StaffSelectionState } from "./types";
import { useDownloadFormState } from "./useDownloadFormState";

export type { Inputs } from "./types";

type DownloadFormProps = {
  mode?: "inline" | "dialog";
};

const EXPAND_BUTTON_COLOR = designTokenVar(
  "color.feedback.success.base",
  "rgb(30 170 106)",
);
const EXPAND_BUTTON_COLOR_HOVER = designTokenVar(
  "color.brand.primary.dark",
  "rgb(11 126 71)",
);
const EXPAND_BUTTON_BORDER = designTokenVar(
  "color.feedback.success.border",
  "rgba(30, 170, 106, 0.4)",
);
const EXPAND_BUTTON_BACKGROUND = designTokenVar(
  "color.feedback.success.surface",
  "rgb(236 248 241)",
);

export default function DownloadForm({ mode = "inline" }: DownloadFormProps) {
  const { authStatus } = useContext(AuthContext);
  const isAuthenticated = authStatus === "authenticated";
  const [isExpanded, setIsExpanded] = useState(mode === "dialog");
  const {
    staffs,
    loading: staffLoading,
    error: staffError,
  } = useStaffs({
    isAuthenticated,
  });
  const {
    closeDates,
    loading: closeDateLoading,
    error: closeDateError,
  } = useCloseDates();
  const {
    selectedStaff,
    setSelectedStaff,
    selectedPeriodMode,
    setSelectedPeriodMode,
    startDate,
    setStartDate,
    endDate,
    setEndDate,
    workDates,
    selectedCloseDate,
  } = useDownloadFormState(closeDates);
  const closeMonthSelectLabelId = "attendance-download-close-month-select";

  const { onClick: onDetailDownload, disabled: detailDownloadDisabled } =
    useExportAttendancesAction({
      workDates,
      selectedStaff,
    });
  const { onClick: onAggregateDownload, disabled: aggregateDownloadDisabled } =
    useAggregateExportAction({
      workDates,
      selectedStaff,
    });

  if (staffLoading || closeDateLoading) {
    return (
      <div className="flex justify-center py-8 text-sm text-slate-500">
        読み込み中...
      </div>
    );
  }

  if (staffError || closeDateError) {
    return (
      <div className="rounded-[18px] border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm text-rose-900">
        エラーが発生しました
      </div>
    );
  }

  const periodSelection: PeriodSelectionState = {
    closeDates,
    closeMonthSelectLabelId,
    selectedCloseDate,
    selectedPeriodMode,
    setSelectedPeriodMode,
    startDate,
    endDate,
    setStartDate,
    setEndDate,
  };
  const staffSelection: StaffSelectionState = {
    staffs,
    selectedStaff,
    setSelectedStaff,
  };
  const downloadActions: DownloadActions = {
    onDetailDownload,
    onAggregateDownload,
    detailDownloadDisabled,
    aggregateDownloadDisabled,
  };

  if (mode === "dialog") {
    return (
      <div
        className="w-full min-w-0"
        style={{ paddingBottom: STANDARD_PADDING.CARD }}
      >
        <ExpandedDownloadPanel
          periodSelection={periodSelection}
          staffSelection={staffSelection}
          downloadActions={downloadActions}
        />
      </div>
    );
  }

  return (
    <div
      className="flex w-full min-w-0 flex-col gap-4 overflow-x-hidden"
      style={{ paddingBottom: STANDARD_PADDING.CARD }}
    >
      <div className="flex w-full flex-col gap-1.5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="text-[1.05rem] font-bold text-slate-900">
            ダウンロード
          </div>
          <div className="mt-0.5 text-[0.92rem] leading-7 text-slate-500">
            期間と対象スタッフを選択して、勤怠データを出力できます。
          </div>
        </div>
        <div className="self-end sm:self-center">
          <AppButton
            variant="outline"
            tone="primary"
            size="sm"
            onClick={() => setIsExpanded((prev) => !prev)}
            className="min-w-0 rounded-full"
            sx={{
              "--variant-outlinedColor": EXPAND_BUTTON_COLOR,
              "--variant-outlinedBorder": EXPAND_BUTTON_BORDER,
              "--variant-outlinedBg": EXPAND_BUTTON_BACKGROUND,
              "&:hover": {
                "--variant-outlinedBorder": EXPAND_BUTTON_COLOR_HOVER,
                "--variant-outlinedBg": EXPAND_BUTTON_BACKGROUND,
              },
            }}
            aria-label={
              isExpanded
                ? "ダウンロード要素を折りたたむ"
                : "ダウンロード要素を展開する"
            }
            aria-expanded={isExpanded}
            aria-controls="attendance-download-panel"
            endIcon={
              isExpanded ? (
                <ExpandLessIcon fontSize="small" />
              ) : (
                <ExpandMoreIcon fontSize="small" />
              )
            }
          >
            {isExpanded ? "折りたたむ" : "展開する"}
          </AppButton>
        </div>
      </div>

      {isExpanded && (
        <ExpandedDownloadPanel
          periodSelection={periodSelection}
          staffSelection={staffSelection}
          downloadActions={downloadActions}
        />
      )}
    </div>
  );
}
