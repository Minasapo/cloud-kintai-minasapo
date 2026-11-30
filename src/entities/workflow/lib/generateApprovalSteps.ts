import {
  ApprovalStatus,
  ApprovalStepInput,
  ApproverSettingMode,
} from "@shared/api/graphql/types";

type ApprovalStepStaffLike = {
  id: string;
  cognitoUserId?: string | null;
  approverSetting?: ApproverSettingMode | null;
  approverSingle?: string | null;
  approverMultiple?: (string | null)[] | null;
};

const findApproverStaffId = (
  approverId: string,
  staffs: ApprovalStepStaffLike[],
): string => {
  const mapped = staffs.find(
    (staff) => staff.cognitoUserId === approverId || staff.id === approverId,
  );
  return mapped ? mapped.id : approverId;
};

const buildStep = (
  approverStaffId: string,
  stepOrder: number,
  idSegment: string | number,
): ApprovalStepInput => ({
  id: `s-${idSegment}-${Date.now()}`,
  approverStaffId,
  decisionStatus: ApprovalStatus.PENDING,
  approverComment: null,
  decisionTimestamp: null,
  stepOrder,
});

export const generateApprovalSteps = (
  staff: ApprovalStepStaffLike,
  staffs: ApprovalStepStaffLike[],
): {
  approvalSteps: ApprovalStepInput[];
  assignedApproverStaffIds: string[];
} => {
  const approvalSteps: ApprovalStepInput[] = [];
  const assignedApproverStaffIds: string[] = [];

  if (staff?.approverSetting === ApproverSettingMode.SINGLE) {
    const target = staff.approverSingle;
    if (target) {
      const approverId = findApproverStaffId(target, staffs);
      approvalSteps.push(buildStep(approverId, 0, 0));
      assignedApproverStaffIds.push(approverId);
    }
  } else if (staff?.approverSetting === ApproverSettingMode.MULTIPLE) {
    const multiple = staff.approverMultiple || [];
    multiple.forEach((approverStaffId, idx) => {
      if (!approverStaffId) return;
      const approverId = findApproverStaffId(approverStaffId, staffs);
      approvalSteps.push(buildStep(approverId, idx, idx));
      assignedApproverStaffIds.push(approverId);
    });
  } else if (staff?.approverSetting === ApproverSettingMode.ADMINS) {
    approvalSteps.push(buildStep("ADMINS", 0, "admin"));
    assignedApproverStaffIds.push("ADMINS");
  }

  return { approvalSteps, assignedApproverStaffIds };
};
