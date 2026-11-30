import { AppButton } from "@shared/ui/button";
import { AppStepper } from "@shared/ui/stepper";
import dayjs from "dayjs";
import { useState } from "react";

import StaffSelector from "../StaffSelector";
import type {
  DownloadActions,
  PeriodSelectionState,
  StaffSelectionState,
} from "../types";
import { DownloadExecutionStep } from "./DownloadExecutionStep";
import { PeriodSelectionStep } from "./PeriodSelectionStep";

const DOWNLOAD_FLOW_STEPS = [
  { key: "period", label: "期間を選択" },
  { key: "staff", label: "対象者を選択" },
  { key: "execute", label: "ダウンロード実行" },
] as const;

export type ExpandedDownloadPanelProps = {
  periodSelection: PeriodSelectionState;
  staffSelection: StaffSelectionState;
  downloadActions: DownloadActions;
};

export function ExpandedDownloadPanel({
  periodSelection,
  staffSelection,
  downloadActions,
}: ExpandedDownloadPanelProps) {
  const [displayStep, setDisplayStep] = useState(0);
  const hasValidRange =
    dayjs(periodSelection.startDate).isValid() &&
    dayjs(periodSelection.endDate).isValid() &&
    !dayjs(periodSelection.startDate).isAfter(dayjs(periodSelection.endDate));
  const hasSelectedStaff = staffSelection.selectedStaff.length > 0;
  const isDownloadDisabled =
    downloadActions.detailDownloadDisabled &&
    downloadActions.aggregateDownloadDisabled;
  const completedSteps = [
    ...(hasValidRange ? [0] : []),
    ...(hasSelectedStaff ? [1] : []),
    ...(!isDownloadDisabled ? [2] : []),
  ];
  const canGoNext =
    (displayStep === 0 && hasValidRange) ||
    (displayStep === 1 && hasSelectedStaff);
  const isFirstStep = displayStep === 0;
  const isLastStep = displayStep === DOWNLOAD_FLOW_STEPS.length - 1;

  const handlePrevStep = () => {
    setDisplayStep((prev) => Math.max(prev - 1, 0));
  };

  const handleNextStep = () => {
    if (!canGoNext) {
      return;
    }
    setDisplayStep((prev) =>
      Math.min(prev + 1, DOWNLOAD_FLOW_STEPS.length - 1),
    );
  };

  return (
    <div id="attendance-download-panel" className="w-full">
      <div className="mx-auto flex w-full max-w-[880px] min-w-0 flex-col gap-6 px-1 sm:px-2 md:px-0">
        <div className="rounded-2xl border border-slate-200/80 bg-white/70 px-3 py-4 shadow-sm sm:px-4">
          <AppStepper
            steps={DOWNLOAD_FLOW_STEPS}
            activeStep={displayStep}
            completedSteps={completedSteps}
            sx={{
              "& .MuiStepLabel-label": {
                fontSize: "0.85rem",
              },
            }}
          />
        </div>

        {displayStep === 0 && (
          <PeriodSelectionStep periodSelection={periodSelection} />
        )}

        {displayStep === 1 && <StaffSelector {...staffSelection} />}

        {displayStep === 2 && <DownloadExecutionStep {...downloadActions} />}

        <div className="flex items-center justify-between gap-2">
          <AppButton
            variant="outline"
            tone="secondary"
            size="sm"
            onClick={handlePrevStep}
            disabled={isFirstStep}
            className="min-w-0"
          >
            戻る
          </AppButton>
          {!isLastStep && (
            <AppButton
              variant="solid"
              tone="primary"
              size="sm"
              onClick={handleNextStep}
              disabled={!canGoNext}
              className="min-w-0"
            >
              次へ
            </AppButton>
          )}
        </div>
      </div>
    </div>
  );
}
