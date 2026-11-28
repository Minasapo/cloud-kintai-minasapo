import { Box, Step, StepLabel, Stepper } from "@mui/material";
import { AppButton } from "@shared/ui/button";
import { AppDialog } from "@shared/ui/feedback";

import type { WorkflowRepairPlan } from "../services/workflowRepair";

type WorkflowRepairDialogProps = {
  open: boolean;
  isCheckingRepairNeed: boolean;
  isRepairing: boolean;
  repairStep: number;
  repairCompleted: boolean;
  dialogRepairPlan: WorkflowRepairPlan | null;
  onClose: () => void;
  onConfirm: () => void;
};

export default function WorkflowRepairDialog({
  open,
  isCheckingRepairNeed,
  isRepairing,
  repairStep,
  repairCompleted,
  dialogRepairPlan,
  onClose,
  onConfirm,
}: WorkflowRepairDialogProps) {
  return (
    <AppDialog
      open={open}
      title="データの修復"
      onClose={onClose}
      loading={false}
      maxWidth="sm"
    >
      <div className="w-full">
        <Stepper activeStep={repairStep} sx={{ mb: 3 }}>
          <Step completed={!isCheckingRepairNeed}>
            <StepLabel>修復要否の確認</StepLabel>
          </Step>
          <Step completed={repairStep > 1}>
            <StepLabel>修復内容の確認</StepLabel>
          </Step>
          <Step completed={repairCompleted}>
            <StepLabel>修復を実行</StepLabel>
          </Step>
        </Stepper>

        {isCheckingRepairNeed && (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="mb-4">
              <div
                className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"
                role="status"
                aria-label="修復要否を確認中..."
              />
            </div>
            <p className="text-sm font-medium text-gray-700">
              修復の必要性を確認中...
            </p>
          </div>
        )}

        {!isCheckingRepairNeed && !dialogRepairPlan && (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="mb-4 flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-700">
              データの修復の必要はありませんでした
            </p>
          </div>
        )}

        {repairStep === 1 && dialogRepairPlan && (
          <div className="space-y-4">
            <div>
              <p className="m-0 text-sm font-semibold mb-2">修復理由</p>
              <p className="m-0 text-sm text-gray-700 bg-blue-50 p-3 rounded-lg border border-blue-200">
                {dialogRepairPlan.repairReason}
              </p>
            </div>
            <div>
              <p className="m-0 text-sm font-semibold mb-2">修復内容</p>
              <ul className="m-0 space-y-2">
                {dialogRepairPlan.repairDetails.map((detail, index) => (
                  <li
                    key={index}
                    className="flex items-start gap-2 text-sm text-gray-700 bg-gray-50 p-2 rounded"
                  >
                    <span className="text-green-600 font-bold">✓</span>
                    <span>{detail}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {repairStep === 1 && (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="mb-4">
              <div
                className="w-12 h-12 rounded-full border-4 border-blue-200 border-t-blue-600 animate-spin"
                role="status"
                aria-label="修復中..."
              />
            </div>
            <p className="text-sm font-medium text-gray-700">修復を実行中...</p>
            <p className="text-xs text-gray-500 mt-1">しばらくお待ちください</p>
          </div>
        )}

        {repairStep === 2 && repairCompleted && (
          <div className="flex flex-col items-center justify-center py-6">
            <div className="mb-4 flex items-center justify-center w-16 h-16 rounded-full bg-green-100">
              <svg
                className="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-gray-700">
              修復が完了しました
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {dialogRepairPlan?.successMessage}
            </p>
          </div>
        )}

        <Box
          sx={{ display: "flex", gap: 1, mt: 4, justifyContent: "flex-end" }}
        >
          {!isCheckingRepairNeed && !dialogRepairPlan && (
            <AppButton variant="solid" tone="primary" onClick={onClose}>
              閉じる
            </AppButton>
          )}
          {repairStep === 1 && dialogRepairPlan && (
            <>
              <AppButton
                variant="outline"
                tone="neutral"
                onClick={onClose}
                disabled={isRepairing}
              >
                キャンセル
              </AppButton>
              <AppButton
                variant="solid"
                tone="secondary"
                onClick={onConfirm}
                disabled={isRepairing}
              >
                修復する
              </AppButton>
            </>
          )}
          {repairStep === 2 && (
            <AppButton variant="solid" tone="primary" onClick={onClose}>
              閉じる
            </AppButton>
          )}
        </Box>
      </div>
    </AppDialog>
  );
}
