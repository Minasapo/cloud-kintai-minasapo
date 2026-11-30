import ChevronLeftRoundedIcon from "@mui/icons-material/ChevronLeftRounded";
import {
  AppButton,
  AppSplitButton,
  type AppSplitButtonOption,
} from "@shared/ui/button";
import { SectionTitle } from "@shared/ui/typography";
import { useMemo } from "react";

import {
  type ActionType,
  useActionSelection,
} from "../hooks/useActionSelection";
import {
  HERO_BACKGROUND,
  HERO_BORDER,
  HERO_TITLE,
} from "../styles/workflowDetailTokens";

type WorkflowDetailHeroProps = {
  showBackButton: boolean;
  onBack?: () => void;
  handleApprove: () => void;
  isApproveDisabled: boolean;
  handleReject: () => void;
  isRejectDisabled: boolean;
  handleRepair?: () => void;
  isRepairDisabled?: boolean;
  repairActionLabel?: string | null;
};

type WorkflowDetailActionOption = AppSplitButtonOption & {
  key: ActionType;
  disabled: boolean;
};

export default function WorkflowDetailHero({
  showBackButton,
  onBack,
  handleApprove,
  isApproveDisabled,
  handleReject,
  isRejectDisabled,
  handleRepair,
  isRepairDisabled,
  repairActionLabel,
}: WorkflowDetailHeroProps) {
  const splitButtonOptions: WorkflowDetailActionOption[] = useMemo(
    () => {
      const options: WorkflowDetailActionOption[] = [
        {
          key: "approve",
          label: "承認",
          disabled: isApproveDisabled,
        },
        {
          key: "reject",
          label: "却下",
          disabled: isRejectDisabled,
        },
      ];

      if (handleRepair && repairActionLabel) {
        options.push({
          key: "repair",
          label: repairActionLabel,
          disabled: Boolean(isRepairDisabled),
        });
      }

      return options;
    },
    [
      handleRepair,
      repairActionLabel,
      isRepairDisabled,
      isApproveDisabled,
      isRejectDisabled,
    ],
  );

  const { selectedAction, handleActionChange } = useActionSelection({
    options: splitButtonOptions,
  });

  const handleSplitButtonAction = () => {
    if (selectedAction === "repair") {
      handleRepair?.();
    } else if (selectedAction === "approve") {
      handleApprove();
    } else if (selectedAction === "reject") {
      handleReject();
    }
  };

  return (
    <div
      className="mb-6 flex flex-col gap-4 rounded-2xl p-4 sm:p-5"
      style={{
        border: `1px solid ${HERO_BORDER}`,
        background: HERO_BACKGROUND,
      }}
    >
      {showBackButton && onBack && (
        <div>
          <AppButton
            variant="ghost"
            tone="secondary"
            size="sm"
            onClick={onBack}
            className="min-w-0"
            startIcon={<ChevronLeftRoundedIcon sx={{ fontSize: 18 }} />}
          >
            ワークフロー一覧へ戻る
          </AppButton>
        </div>
      )}

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <SectionTitle
              className="m-0 text-2xl font-extrabold leading-tight"
              style={{ color: HERO_TITLE }}
            >
              申請内容の確認
            </SectionTitle>
          </div>
        </div>

        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
          <AppSplitButton
            options={splitButtonOptions}
            selectedKey={selectedAction}
            onSelectedKeyChange={handleActionChange}
            onPrimaryClick={handleSplitButtonAction}
            variant="solid"
            tone={
              selectedAction === "reject"
                ? "danger"
                : selectedAction === "repair"
                  ? "secondary"
                  : "primary"
            }
            size="sm"
            className="w-40"
          />
        </div>
      </div>
    </div>
  );
}
