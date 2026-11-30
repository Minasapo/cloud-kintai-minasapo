import {
  ApprovalStatus,
  ApproverMultipleMode,
  GetWorkflowQuery,
  UpdateWorkflowInput,
  WorkflowCategory,
  WorkflowStatus,
} from "@shared/api/graphql/types";
import { act, renderHook } from "@testing-library/react";
import dayjs from "dayjs";

import {
  processClockCorrectionApprovalAttendance,
  processPaidLeaveApprovalAttendance,
  WorkflowApprovalUserError,
} from "../../services/workflowApprovalAttendanceService";
import { useWorkflowApprovalActions } from "../useWorkflowApprovalActions";

const logOperationEventMock = jest.fn();

jest.mock("@entities/operation-log/model/canonicalOperationLog", () => ({
  __esModule: true,
  logOperationEvent: (...args: unknown[]) => logOperationEventMock(...args),
}));

jest.mock("../../services/workflowApprovalAttendanceService", () => {
  const actual = jest.requireActual(
    "../../services/workflowApprovalAttendanceService"
  );
  return {
    ...actual,
    processPaidLeaveApprovalAttendance: jest.fn(),
    processClockCorrectionApprovalAttendance: jest.fn(),
  };
});

type WorkflowData = NonNullable<GetWorkflowQuery["getWorkflow"]>;

const processPaidLeaveMock = processPaidLeaveApprovalAttendance as jest.Mock;
const processClockCorrectionMock =
  processClockCorrectionApprovalAttendance as jest.Mock;
const confirmSpy = jest.spyOn(window, "confirm");

const createWorkflow = (
  overrides: Partial<WorkflowData> = {}
): WorkflowData => ({
  __typename: "Workflow",
  id: "workflow-1",
  approvedStaffIds: [],
  rejectedStaffIds: [],
  finalDecisionTimestamp: null,
  category: WorkflowCategory.CUSTOM,
  staffId: "staff-1",
  status: WorkflowStatus.PENDING,
  assignedApproverStaffIds: ["approver-1"],
  approvalSteps: [
    {
      __typename: "ApprovalStep",
      id: "step-1",
      approverStaffId: "approver-1",
      decisionStatus: ApprovalStatus.PENDING,
      approverComment: null,
      decisionTimestamp: null,
      stepOrder: 0,
    },
  ],
  nextApprovalStepIndex: 0,
  submitterApproverSetting: null,
  submitterApproverId: null,
  submitterApproverIds: null,
  submitterApproverMultipleMode: ApproverMultipleMode.ANY,
  overTimeDetails: {
    __typename: "OverTimeWorkflow",
    date: "2026-02-01",
    startTime: "09:00",
    endTime: "18:00",
    reason: "",
  },
  comments: [],
  createdAt: "2026-02-01T00:00:00.000Z",
  updatedAt: "2026-02-01T00:00:00.000Z",
  ...overrides,
});

describe("useWorkflowApprovalActions", () => {
  const updateWorkflow = jest.fn<Promise<WorkflowData>, [UpdateWorkflowInput]>();
  const setWorkflow = jest.fn<void, [WorkflowData]>();
  const notifySuccess = jest.fn<void, [string]>();
  const notifyError = jest.fn<void, [string]>();
  const getAttendanceByStaffAndDate = jest.fn(() => ({
    unwrap: jest.fn(),
  }));
  const createAttendance = jest.fn(() => ({ unwrap: jest.fn() }));
  const updateAttendance = jest.fn(() => ({ unwrap: jest.fn() }));
  const staffs = [
    {
      id: "approver-staff-id",
      cognitoUserId: "cognito-approver-id",
      familyName: "承認",
      givenName: "者",
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    processPaidLeaveMock.mockResolvedValue({ kind: "updated" });
    processClockCorrectionMock.mockResolvedValue({ kind: "updated" });
    logOperationEventMock.mockResolvedValue(undefined);
  });

  it("承認時にworkflowを更新し成功通知を出す", async () => {
    const workflow = createWorkflow();
    updateWorkflow.mockResolvedValue(
      createWorkflow({ status: WorkflowStatus.APPROVED })
    );

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = false;
    await act(async () => {
      succeeded = await result.current.handleApprove();
    });

    expect(updateWorkflow).toHaveBeenCalledTimes(1);
    expect(setWorkflow).toHaveBeenCalledTimes(1);
    expect(notifySuccess).toHaveBeenCalledWith("承認しました");
    expect(notifyError).not.toHaveBeenCalled();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(succeeded).toBe(true);
  });

  it("却下時にworkflowを更新し成功通知を出す", async () => {
    const workflow = createWorkflow();
    updateWorkflow.mockResolvedValue(
      createWorkflow({ status: WorkflowStatus.REJECTED })
    );

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = false;
    await act(async () => {
      succeeded = await result.current.handleReject();
    });

    expect(updateWorkflow).toHaveBeenCalledTimes(1);
    expect(setWorkflow).toHaveBeenCalledTimes(1);
    expect(notifySuccess).toHaveBeenCalledWith("却下しました");
    expect(notifyError).not.toHaveBeenCalled();
    expect(confirmSpy).not.toHaveBeenCalled();
    expect(succeeded).toBe(true);
    expect(
      JSON.parse(JSON.stringify(updateWorkflow.mock.calls[0][0]))
    ).toMatchObject({
      status: WorkflowStatus.REJECTED,
      nextApprovalStepIndex: null,
    });
  });

  it.each([
    {
      label: "単一ステップの最終承認",
      mode: ApproverMultipleMode.ORDER,
      decisions: [ApprovalStatus.PENDING],
      currentIndex: 0,
      expectedIndex: null,
      expectedStatus: WorkflowStatus.APPROVED,
    },
    {
      label: "順次承認の最終ステップ",
      mode: ApproverMultipleMode.ORDER,
      decisions: [ApprovalStatus.APPROVED, ApprovalStatus.PENDING],
      currentIndex: 1,
      expectedIndex: null,
      expectedStatus: WorkflowStatus.APPROVED,
    },
    {
      label: "いずれか一人の承認で確定",
      mode: ApproverMultipleMode.ANY,
      decisions: [ApprovalStatus.PENDING, ApprovalStatus.PENDING],
      currentIndex: 0,
      expectedIndex: null,
      expectedStatus: WorkflowStatus.APPROVED,
    },
    {
      label: "順次承認の途中ステップ",
      mode: ApproverMultipleMode.ORDER,
      decisions: [ApprovalStatus.PENDING, ApprovalStatus.PENDING],
      currentIndex: 0,
      expectedIndex: 1,
      expectedStatus: WorkflowStatus.PENDING,
    },
  ])(
    "$labelの場合、送信する次ステップ番号を$expectedIndexにすること",
    async ({
      mode,
      decisions,
      currentIndex,
      expectedIndex,
      expectedStatus,
    }) => {
      const approvalSteps = decisions.map((decisionStatus, index) => ({
        __typename: "ApprovalStep" as const,
        id: `step-${index}`,
        approverStaffId:
          index === currentIndex ? staffs[0].id : `other-approver-${index}`,
        decisionStatus,
        approverComment: null,
        decisionTimestamp:
          decisionStatus === ApprovalStatus.APPROVED
            ? "2026-02-01T10:00:00.000Z"
            : null,
        stepOrder: index,
      }));
      const workflow = createWorkflow({
        approvalSteps,
        assignedApproverStaffIds: approvalSteps.map(
          (step) => step.approverStaffId
        ),
        approvedStaffIds: approvalSteps
          .filter((step) => step.decisionStatus === ApprovalStatus.APPROVED)
          .map((step) => step.approverStaffId),
        nextApprovalStepIndex: currentIndex,
        submitterApproverMultipleMode: mode,
      });
      updateWorkflow.mockResolvedValue(
        createWorkflow({
          status: expectedStatus,
          nextApprovalStepIndex: expectedIndex,
        })
      );
      const { result } = renderHook(() =>
        useWorkflowApprovalActions({
          workflow,
          cognitoUser: { id: "cognito-approver-id" },
          staffs,
          updateWorkflow,
          setWorkflow,
          notifySuccess,
          notifyError,
          getStartTime: () => dayjs("2026-02-01T09:00:00"),
          getEndTime: () => dayjs("2026-02-01T18:00:00"),
          getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
          getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
          getAttendanceByStaffAndDate,
          createAttendance,
          updateAttendance,
        })
      );

      await act(async () => {
        expect(await result.current.handleApprove()).toBe(true);
      });

      expect(updateWorkflow).toHaveBeenCalledTimes(1);
      const input = updateWorkflow.mock.calls[0][0];
      expect(JSON.parse(JSON.stringify(input))).toMatchObject({
        status: expectedStatus,
        nextApprovalStepIndex: expectedIndex,
        approvalSteps: [
          ...approvalSteps.slice(0, currentIndex).map((step) =>
            expect.objectContaining({
              id: step.id,
              decisionStatus: step.decisionStatus,
            })
          ),
          expect.objectContaining({
            id: approvalSteps[currentIndex].id,
            approverStaffId: staffs[0].id,
            decisionStatus: ApprovalStatus.APPROVED,
          }),
          ...approvalSteps.slice(currentIndex + 1).map((step) =>
            expect.objectContaining({
              id: step.id,
              decisionStatus: step.decisionStatus,
            })
          ),
        ],
      });
      expect(notifyError).not.toHaveBeenCalled();
    }
  );

  it("PENDING でも却下可能ステップがない場合は却下せずエラー通知する", async () => {
    const workflow = createWorkflow({
      status: WorkflowStatus.PENDING,
      approvalSteps: [
        {
          __typename: "ApprovalStep",
          id: "step-1",
          approverStaffId: "approver-1",
          decisionStatus: ApprovalStatus.APPROVED,
          approverComment: null,
          decisionTimestamp: "2026-02-01T10:00:00.000Z",
          stepOrder: 0,
        },
      ],
      nextApprovalStepIndex: 0,
    });

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = true;
    await act(async () => {
      succeeded = await result.current.handleReject();
    });

    expect(succeeded).toBe(false);
    expect(updateWorkflow).not.toHaveBeenCalled();
    expect(notifyError).toHaveBeenCalledWith(
      "却下可能なステップが見つかりませんでした。"
    );
  });

  it("キャンセル済み申請の承認は失敗として扱う", async () => {
    const workflow = createWorkflow({
      status: WorkflowStatus.CANCELLED,
    });

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = true;
    await act(async () => {
      succeeded = await result.current.handleApprove();
    });

    expect(succeeded).toBe(false);
    expect(updateWorkflow).not.toHaveBeenCalled();
    expect(notifyError).toHaveBeenCalledWith("キャンセル済みの申請には操作できません");
  });

  it("承認者が解決できない場合は失敗を返す", async () => {
    const workflow = createWorkflow();

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "unknown-user" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = true;
    await act(async () => {
      succeeded = await result.current.handleApprove();
    });

    expect(succeeded).toBe(false);
    expect(updateWorkflow).not.toHaveBeenCalled();
    expect(notifyError).toHaveBeenCalledWith(
      "承認を実行するユーザー情報が取得できませんでした。"
    );
  });

  it("打刻修正のユーザーエラー時はエラー通知して承認成功通知しない", async () => {
    const workflow = createWorkflow({
      category: WorkflowCategory.CLOCK_CORRECTION,
    });
    updateWorkflow.mockResolvedValue(
      createWorkflow({
        category: WorkflowCategory.CLOCK_CORRECTION,
        status: WorkflowStatus.APPROVED,
      })
    );
    processClockCorrectionMock.mockRejectedValue(
      new WorkflowApprovalUserError("入力エラー")
    );

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = true;
    await act(async () => {
      succeeded = await result.current.handleApprove();
    });

    expect(succeeded).toBe(false);
    expect(notifyError).toHaveBeenCalledWith("入力エラー");
    expect(notifySuccess).not.toHaveBeenCalledWith("承認しました");
  });

  it("有給の期間不備スキップ時はスキップ通知して承認成功通知しない", async () => {
    const workflow = createWorkflow({
      category: WorkflowCategory.PAID_LEAVE,
    });
    updateWorkflow.mockResolvedValue(
      createWorkflow({
        category: WorkflowCategory.PAID_LEAVE,
        status: WorkflowStatus.APPROVED,
      })
    );
    processPaidLeaveMock.mockResolvedValue({
      kind: "skipped",
      reason: "missing_period",
    });

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = false;
    await act(async () => {
      succeeded = await result.current.handleApprove();
    });

    expect(succeeded).toBe(true);
    expect(notifySuccess).toHaveBeenCalledWith(
      "有給申請を承認しました（勤怠情報の更新はスキップ）"
    );
    expect(notifySuccess).not.toHaveBeenCalledWith("承認しました");
  });

  it("承認済み申請の却下（差し戻し）は REJECTED に遷移して差し戻し通知を出す", async () => {
    const workflow = createWorkflow({
      status: WorkflowStatus.APPROVED,
      approvedStaffIds: ["approver-staff-id"],
      finalDecisionTimestamp: "2026-02-01T10:00:00.000Z",
      approvalSteps: [
        {
          __typename: "ApprovalStep",
          id: "step-1",
          approverStaffId: "approver-1",
          decisionStatus: ApprovalStatus.APPROVED,
          approverComment: null,
          decisionTimestamp: "2026-02-01T10:00:00.000Z",
          stepOrder: 0,
        },
      ],
    });
    updateWorkflow.mockResolvedValue(
      createWorkflow({ status: WorkflowStatus.REJECTED })
    );

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    let succeeded = false;
    await act(async () => {
      succeeded = await result.current.handleReject();
    });

    expect(succeeded).toBe(true);
    expect(updateWorkflow).toHaveBeenCalledTimes(1);
    expect(setWorkflow).toHaveBeenCalledTimes(1);
    expect(notifySuccess).toHaveBeenCalledWith("差し戻しました");
    expect(notifyError).not.toHaveBeenCalled();

    const updateInput = updateWorkflow.mock.calls[0][0] as UpdateWorkflowInput;
    expect(updateInput.status).toBe(WorkflowStatus.REJECTED);
    expect(JSON.parse(JSON.stringify(updateInput))).toHaveProperty(
      "nextApprovalStepIndex",
      null
    );
    expect(
      updateInput.comments?.some(
        (c) =>
          typeof c === "object" &&
          c !== null &&
          "text" in c &&
          (c as { text?: string }).text === "承認済みの申請を差し戻しました"
      )
    ).toBe(true);
  });

  it("承認済み申請の差し戻し時に operationLog が workflow.revert として記録される", async () => {
    const workflow = createWorkflow({
      status: WorkflowStatus.APPROVED,
      approvedStaffIds: ["approver-staff-id"],
      finalDecisionTimestamp: "2026-02-01T10:00:00.000Z",
      approvalSteps: [
        {
          __typename: "ApprovalStep",
          id: "step-1",
          approverStaffId: "approver-1",
          decisionStatus: ApprovalStatus.APPROVED,
          approverComment: null,
          decisionTimestamp: "2026-02-01T10:00:00.000Z",
          stepOrder: 0,
        },
      ],
    });
    updateWorkflow.mockResolvedValue(
      createWorkflow({ status: WorkflowStatus.REJECTED })
    );

    const { result } = renderHook(() =>
      useWorkflowApprovalActions({
        workflow,
        cognitoUser: { id: "cognito-approver-id" },
        staffs,
        updateWorkflow,
        setWorkflow,
        notifySuccess,
        notifyError,
        getStartTime: () => dayjs("2026-02-01T09:00:00"),
        getEndTime: () => dayjs("2026-02-01T18:00:00"),
        getLunchRestStartTime: () => dayjs("2026-02-01T12:00:00"),
        getLunchRestEndTime: () => dayjs("2026-02-01T13:00:00"),
        getAttendanceByStaffAndDate,
        createAttendance,
        updateAttendance,
      })
    );

    await act(async () => {
      await result.current.handleReject();
    });

    expect(logOperationEventMock).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "workflow.revert",
        details: expect.objectContaining({ result: "reverted" }),
      })
    );
  });
});
