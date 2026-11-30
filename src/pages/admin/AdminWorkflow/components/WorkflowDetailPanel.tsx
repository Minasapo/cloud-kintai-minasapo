import { useAppDispatchV2 } from "@app/hooks";
import { AuthContext } from "@app/providers/auth/AuthContext";
import { useStaffs } from "@entities/staff/model/useStaffs/useStaffs";
import useWorkflows from "@entities/workflow/model/useWorkflows";
import { GetWorkflowQuery } from "@shared/api/graphql/types";
import { createLogger } from "@shared/lib/logger";
import { pushNotification } from "@shared/lib/store/notificationSlice";
import { useAppNotification } from "@shared/lib/useAppNotification";
import { SubsectionTitle } from "@shared/ui/typography";
import { useCallback, useContext, useMemo } from "react";

import { useWorkflowApprovalActions } from "../hooks/useWorkflowApprovalActions";
import { useWorkflowAttendanceSync } from "../hooks/useWorkflowAttendanceSync";
import { useWorkflowDetailData } from "../hooks/useWorkflowDetailData";
import { useWorkflowRepair } from "../hooks/useWorkflowRepair";
import { resolveWorkflowActionState } from "../services/approvalWorkflowHelpers";
import { buildWorkflowRepairPlan } from "../services/workflowRepair";
import {
  ERROR_TEXT,
  LOADING_TEXT,
  PANEL_BACKGROUND,
  PANEL_BORDER,
  PANEL_RADIUS,
  PANEL_SHADOW,
  SECTION_TITLE,
} from "../styles/workflowDetailTokens";
import WorkflowCommentSection from "./WorkflowCommentSection";
import WorkflowDetailHero from "./WorkflowDetailHero";
import WorkflowRepairDialog from "./WorkflowRepairDialog";

const logger = createLogger("WorkflowDetailPanel");

interface WorkflowDetailPanelProps {
  workflowId?: string;
  onBack?: () => void;
  showBackButton?: boolean;
}

export default function WorkflowDetailPanel({
  workflowId,
  onBack,
  showBackButton = false,
}: WorkflowDetailPanelProps) {
  const { cognitoUser, authStatus } = useContext(AuthContext);
  const isAuthenticated = authStatus === "authenticated";
  const { staffs } = useStaffs({ isAuthenticated });
  const { notify } = useAppNotification();
  const {
    getStartTime,
    getEndTime,
    getLunchRestStartTime,
    getLunchRestEndTime,
    getAttendanceByStaffAndDate,
    createAttendance,
    updateAttendance,
  } = useWorkflowAttendanceSync();
  const { update: updateWorkflow } = useWorkflows({ isAuthenticated });
  const currentStaffId = useMemo(() => {
    if (!cognitoUser?.id) return null;
    return (
      staffs.find((staff) => staff.cognitoUserId === cognitoUser.id)?.id ?? null
    );
  }, [cognitoUser, staffs]);
  const handleNewCommentNotification = useCallback(() => {
    notify({
      title: "新着コメントがあります",
      description: "ワークフローに新しいコメントが投稿されました",
      tone: "info",
      dedupeKey: `workflow-comment-${workflowId ?? "unknown"}`,
    });
  }, [notify, workflowId]);
  const { workflow, setWorkflow, loading, error } = useWorkflowDetailData(
    workflowId,
    {
      currentStaffId,
      onNewComment: handleNewCommentNotification,
    },
  );
  const dispatch = useAppDispatchV2();
  const workflowActionState = resolveWorkflowActionState(workflow);
  const workflowRepairPlan = buildWorkflowRepairPlan(
    workflow,
    workflowActionState.issue,
  );
  const isApproveDisabled = !workflowActionState.canApprove;
  const isRejectDisabled = !workflowActionState.canReject;
  const { handleApprove, handleReject } = useWorkflowApprovalActions({
    workflow,
    cognitoUser,
    staffs,
    updateWorkflow: (input) =>
      updateWorkflow(input) as Promise<
        NonNullable<GetWorkflowQuery["getWorkflow"]>
      >,
    setWorkflow,
    notifySuccess: (message) =>
      dispatch(pushNotification({ tone: "success", message })),
    notifyError: (message) =>
      dispatch(pushNotification({ tone: "error", message })),
    notifyInfo: (title, description) =>
      dispatch(
        pushNotification({
          tone: "info",
          message: title,
          description,
          autoHideMs: null,
        }),
      ),
    getStartTime,
    getEndTime,
    getLunchRestStartTime,
    getLunchRestEndTime,
    getAttendanceByStaffAndDate,
    createAttendance,
    updateAttendance,
  });
  const {
    isRepairConfirmOpen,
    isRepairing,
    repairStep,
    repairCompleted,
    isCheckingRepairNeed,
    dialogRepairPlan,
    handleRepairClick,
    handleRepairConfirm,
    handleRepairDialogClose,
  } = useWorkflowRepair({
    workflowId: workflow?.id ?? null,
    workflowRepairPlan,
    executeRepair: (input) =>
      updateWorkflow(input) as Promise<
        NonNullable<GetWorkflowQuery["getWorkflow"]>
      >,
    onRepaired: setWorkflow,
    notify,
  });
  return (
    <section
      className="w-full p-4 sm:p-6"
      style={{
        borderRadius: PANEL_RADIUS,
        border: `1px solid ${PANEL_BORDER}`,
        backgroundColor: PANEL_BACKGROUND,
        boxShadow: PANEL_SHADOW,
      }}
    >
      <WorkflowDetailHero
        showBackButton={showBackButton}
        onBack={onBack}
        handleApprove={handleApprove}
        isApproveDisabled={isApproveDisabled}
        handleReject={handleReject}
        isRejectDisabled={isRejectDisabled}
        handleRepair={handleRepairClick}
        isRepairDisabled={false}
        repairActionLabel="データを自動修復"
      />

      <WorkflowRepairDialog
        open={isRepairConfirmOpen}
        isCheckingRepairNeed={isCheckingRepairNeed}
        isRepairing={isRepairing}
        repairStep={repairStep}
        repairCompleted={repairCompleted}
        dialogRepairPlan={dialogRepairPlan}
        onClose={handleRepairDialogClose}
        onConfirm={handleRepairConfirm}
      />

      {loading && (
        <p className="m-0 text-sm" style={{ color: LOADING_TEXT }}>
          読み込み中...
        </p>
      )}

      {error && (
        <p className="m-0 text-sm" style={{ color: ERROR_TEXT }}>
          {error}
        </p>
      )}

      {!loading && !error && (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          <div className="min-w-0 xl:col-span-12">
            <SubsectionTitle
              className="mb-2 text-base font-bold"
              style={{ color: SECTION_TITLE }}
            >
              コメントと対応履歴
            </SubsectionTitle>
            <WorkflowCommentSection
              workflow={workflow}
              staffs={staffs}
              cognitoUser={cognitoUser}
              onWorkflowUpdated={setWorkflow}
              onSuccess={(message) =>
                dispatch(
                  pushNotification({
                    tone: "success",
                    message: message,
                  }),
                )
              }
              onError={(message) => {
                logger.error("Failed to send comment:", message);
                dispatch(
                  pushNotification({
                    tone: "error",
                    message: message,
                  }),
                );
              }}
            />
          </div>
        </div>
      )}
    </section>
  );
}
