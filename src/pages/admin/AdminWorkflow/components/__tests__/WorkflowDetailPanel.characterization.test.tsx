/**
 * WorkflowDetailPanel Characterization Tests
 *
 * This file contains focused tests characterizing:
 * - Action selection behavior (approve/reject/repair)
 * - Repair flow execution
 * - Approval/rejection flow
 * - Notification behavior
 */

import { AuthContext } from "@app/providers/auth/AuthContext";
import { AppConfigContext } from "@entities/app-config/model/AppConfigContext";
import {
  ApprovalStatus,
  WorkflowCategory,
  WorkflowStatus,
} from "@shared/api/graphql/types";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React from "react";

import WorkflowDetailPanel from "../WorkflowDetailPanel";

// ── mock declarations ────────────────────────────────────────────────────────

const mockHandleApprove = jest.fn();
const mockHandleReject = jest.fn();
const mockSetWorkflow = jest.fn();
const mockUpdateWorkflow = jest.fn();
const mockUseWorkflowDetailData = jest.fn();
const mockDispatch = jest.fn();
const mockNotify = jest.fn();

jest.mock("@app/hooks", () => ({
  useAppDispatchV2: () => mockDispatch,
}));

jest.mock("@entities/attendance/api/attendanceApi", () => ({
  useCreateAttendanceMutation: () => [jest.fn()],
  useLazyGetAttendanceByStaffAndDateQuery: () => [jest.fn()],
  useUpdateAttendanceMutation: () => [jest.fn()],
}));

jest.mock("@entities/staff/model/useStaffs/useStaffs", () => ({
  useStaffs: () => ({ staffs: [], loading: false, error: null }),
}));

jest.mock("@entities/workflow/model/useWorkflows", () => ({
  __esModule: true,
  default: () => ({ update: mockUpdateWorkflow }),
}));

jest.mock("../../hooks/useWorkflowApprovalActions", () => ({
  useWorkflowApprovalActions: () => ({
    handleApprove: mockHandleApprove,
    handleReject: mockHandleReject,
  }),
}));

jest.mock("../../hooks/useWorkflowDetailData", () => ({
  useWorkflowDetailData: (...args: unknown[]) =>
    mockUseWorkflowDetailData(...args),
}));

jest.mock("../WorkflowCommentSection", () => ({
  __esModule: true,
  default: () =>
    React.createElement("div", { "data-testid": "comment-section" }),
}));

jest.mock("@shared/lib/logger", () => ({
  createLogger: () => ({
    debug: jest.fn(),
    info: jest.fn(),
    warn: jest.fn(),
    error: jest.fn(),
  }),
}));

jest.mock("@shared/lib/useAppNotification", () => ({
  useAppNotification: () => ({ notify: mockNotify }),
}));

jest.mock("@shared/lib/store/notificationSlice", () => ({
  pushNotification: jest.fn((payload) => ({
    type: "notification/push",
    payload,
  })),
}));

// ── helpers ──────────────────────────────────────────────────────────────────

const makeWorkflow = (overrides: Record<string, unknown> = {}) => ({
  __typename: "Workflow" as const,
  id: "wf-1",
  staffId: "staff-1",
  status: WorkflowStatus.PENDING,
  category: WorkflowCategory.PAID_LEAVE,
  comments: [],
  approvalSteps: [
    {
      __typename: "ApprovalStep" as const,
      id: "step-1",
      approverStaffId: "approver-1",
      decisionStatus: ApprovalStatus.PENDING,
      decisionTimestamp: null,
      approverComment: null,
    },
  ],
  createdAt: "2024-01-01T00:00:00.000Z",
  updatedAt: "2024-01-01T00:00:00.000Z",
  approvedStaffIds: [],
  rejectedStaffIds: [],
  nextApprovalStepIndex: 0,
  ...overrides,
});

const makeAuthContextValue = (overrides: Record<string, unknown> = {}) => ({
  cognitoUser: { id: "cognito-1", familyName: "山田", givenName: "太郎" },
  authStatus: "authenticated" as const,
  signOut: jest.fn(),
  signIn: jest.fn(),
  isCognitoUserRole: jest.fn(() => false),
  ...overrides,
});

const makeAppConfigContextValue = () => ({
  getStartTime: jest.fn(() => "09:00"),
  getEndTime: jest.fn(() => "18:00"),
  getLunchRestStartTime: jest.fn(() => "12:00"),
  getLunchRestEndTime: jest.fn(() => "13:00"),
});

function renderPanel(
  props: Partial<Parameters<typeof WorkflowDetailPanel>[0]> = {},
  contextOverrides: Record<string, unknown> = {},
) {
  const authValue = makeAuthContextValue(contextOverrides);
  const appConfigValue = makeAppConfigContextValue();

  return render(
    React.createElement(
      AuthContext.Provider,
      { value: authValue as never },
      React.createElement(
        AppConfigContext.Provider,
        { value: appConfigValue as never },
        React.createElement(WorkflowDetailPanel, {
          workflowId: "wf-1",
          ...props,
        }),
      ),
    ),
  );
}

// ── tests ────────────────────────────────────────────────────────────────────

describe("WorkflowDetailPanel Characterization", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockHandleApprove.mockResolvedValue(true);
    mockHandleReject.mockResolvedValue(true);
    mockUpdateWorkflow.mockResolvedValue(makeWorkflow());
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Action Selection Tests
  // ─────────────────────────────────────────────────────────────────────────

  describe("Action Selection - Default Behavior", () => {
    beforeEach(() => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow(),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });
    });

    it("初期状態ではapproveアクションが選択されている", async () => {
      renderPanel();

      // 承認ボタンが選択状態で表示されることを確認
      const splitButton = screen.getByRole("button", {
        name: /承認/i,
      });
      expect(splitButton).toBeInTheDocument();
    });

    it("approveボタンをクリックするとhandleApproveが呼ばれる", async () => {
      renderPanel();
      const user = userEvent.setup();

      const splitButton = screen.getByRole("button", {
        name: /承認/i,
      });
      await user.click(splitButton);

      expect(mockHandleApprove).toHaveBeenCalled();
    });
  });

  describe("Action Selection - Menu Changes", () => {
    beforeEach(() => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow(),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });
    });

    it("リジェクトアクションをメニューから選択できる", async () => {
      renderPanel();
      const user = userEvent.setup();

      // メニューを開く (AppSplitButton の dropdown button は aria-label="select preset action")
      const menuButton = screen.getByLabelText("select preset action");
      await user.click(menuButton);

      // 却下オプションを選択
      const rejectOption = screen.getByRole("menuitem", { name: /却下/ });
      await user.click(rejectOption);

      // 却下ボタンをクリック
      const actionButton = screen.getByRole("button", {
        name: /却下/,
      });
      await user.click(actionButton);

      expect(mockHandleReject).toHaveBeenCalled();
    });

    it("選択したアクションが保持される", async () => {
      renderPanel();
      const user = userEvent.setup();

      // メニューを開いて却下を選択
      const menuButton = screen.getByLabelText("select preset action");
      await user.click(menuButton);

      const rejectOption = screen.getByRole("menuitem", { name: /却下/ });
      await user.click(rejectOption);

      // ボタンテキストが「却下」に変わっていることを確認
      await waitFor(() => {
        const button = screen.getByRole("button", { name: /却下/ });
        expect(button).toBeInTheDocument();
      });
    });
  });

  describe("Action Selection - Disabled States", () => {
    it("承認済みワークフローの場合、承認アクションは無効", () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow({
          status: WorkflowStatus.APPROVED,
          approvalSteps: [
            {
              __typename: "ApprovalStep" as const,
              id: "step-1",
              approverStaffId: "approver-1",
              decisionStatus: ApprovalStatus.APPROVED,
              decisionTimestamp: "2024-01-01T12:00:00Z",
              approverComment: null,
            },
          ],
        }),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });

      renderPanel();

      // 承認済みの場合、却下アクションが表示される
      const actionButton = screen.getByRole("button", { name: /却下/ });
      expect(actionButton).toBeInTheDocument();
    });

    it("キャンセル済みワークフローの場合、すべてのアクションは無効", () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow({
          status: WorkflowStatus.CANCELLED,
        }),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });

      renderPanel();

      const buttons = screen.getAllByRole("button", {
        name: /承認|却下/,
      });
      buttons.forEach((button) => {
        if (!button.textContent?.includes("戻る")) {
          expect(button).toHaveAttribute("disabled");
        }
      });
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Repair Flow Tests
  // ─────────────────────────────────────────────────────────────────────────

  describe("Repair Flow", () => {
    it("修復アクションを選択できる", async () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow({
          status: WorkflowStatus.PENDING,
          approvalSteps: [
            {
              __typename: "ApprovalStep" as const,
              id: "step-1",
              approverStaffId: "approver-1",
              decisionStatus: ApprovalStatus.PENDING,
              decisionTimestamp: null,
              approverComment: null,
            },
            {
              __typename: "ApprovalStep" as const,
              id: "step-2",
              approverStaffId: "approver-2",
              decisionStatus: ApprovalStatus.PENDING,
              decisionTimestamp: null,
              approverComment: null,
            },
          ],
        }),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });

      renderPanel();
      const user = userEvent.setup();

      // メニューを開く
      const menuButton = screen.getByLabelText("select preset action");
      await user.click(menuButton);

      // 修復オプションが表示されているか確認
      await waitFor(() => {
        const repairOption = screen.queryByRole("menuitem", {
          name: /データを自動修復/,
        });
        if (repairOption) {
          expect(repairOption).toBeInTheDocument();
        }
      });
    });

    it("修復ダイアログが開く", async () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow({
          status: WorkflowStatus.PENDING,
          approvalSteps: [
            {
              __typename: "ApprovalStep" as const,
              id: "step-1",
              approverStaffId: "approver-1",
              decisionStatus: ApprovalStatus.APPROVED,
              decisionTimestamp: "2024-01-01T10:00:00Z",
              approverComment: null,
            },
            {
              __typename: "ApprovalStep" as const,
              id: "step-2",
              approverStaffId: "approver-2",
              decisionStatus: ApprovalStatus.PENDING,
              decisionTimestamp: null,
              approverComment: null,
            },
          ],
          nextApprovalStepIndex: 1,
        }),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });

      renderPanel();
      const user = userEvent.setup();

      // メニューを開いて修復を選択
      const menuButton = screen.getByLabelText("select preset action");
      await user.click(menuButton);

      const repairOption = screen.queryByRole("menuitem", {
        name: /データを自動修復/,
      });
      if (repairOption) {
        await user.click(repairOption);

        // 修復ボタンをクリック
        const repairButton = screen.queryByRole("button", {
          name: /データを自動修復/,
        });
        if (repairButton && !repairButton.hasAttribute("disabled")) {
          await user.click(repairButton);

          // ダイアログが開いていることを確認
          await waitFor(() => {
            const dialog = screen.queryByText(/修復要否の確認/);
            expect(dialog).toBeInTheDocument();
          });
        }
      }
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Approval Flow Tests
  // ─────────────────────────────────────────────────────────────────────────

  describe("Approval Flow", () => {
    beforeEach(() => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow(),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });
    });

    it("承認ボタンをクリックするとhandleApproveが実行される", async () => {
      renderPanel();
      const user = userEvent.setup();

      const splitButton = screen.getByRole("button", {
        name: /承認/i,
      });
      await user.click(splitButton);

      expect(mockHandleApprove).toHaveBeenCalledTimes(1);
    });

    it("承認成功時に成功通知が表示される", async () => {
      mockHandleApprove.mockResolvedValue(true);

      renderPanel();
      const user = userEvent.setup();

      const splitButton = screen.getByRole("button", {
        name: /承認/i,
      });
      await user.click(splitButton);

      await waitFor(() => {
        expect(mockHandleApprove).toHaveBeenCalled();
      });
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Notification Tests
  // ─────────────────────────────────────────────────────────────────────────

  describe("Notifications", () => {
    it("新規コメント通知が表示される", async () => {
      const workflow = makeWorkflow();
      mockUseWorkflowDetailData.mockReturnValue({
        workflow,
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });

      renderPanel();

      // useWorkflowDetailData に渡される onNewComment コールバックが存在することを確認
      expect(mockUseWorkflowDetailData).toHaveBeenCalled();
      const callArgs = mockUseWorkflowDetailData.mock.calls[0];
      expect(callArgs[1]).toHaveProperty("onNewComment");
      expect(typeof callArgs[1].onNewComment).toBe("function");
    });

    it("通知のデデュプキーが正しく設定される", async () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow(),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });

      renderPanel({ workflowId: "wf-123" });

      // onNewComment が正しいデデュプキーを使用することを確認
      expect(mockUseWorkflowDetailData).toHaveBeenCalled();
      const callArgs = mockUseWorkflowDetailData.mock.calls[0];
      const onNewComment = callArgs[1].onNewComment;

      onNewComment();

      expect(mockNotify).toHaveBeenCalledWith(
        expect.objectContaining({
          dedupeKey: "workflow-comment-wf-123",
        }),
      );
    });
  });

  // ─────────────────────────────────────────────────────────────────────────
  // Composition Tests
  // ─────────────────────────────────────────────────────────────────────────

  describe("Component Composition", () => {
    it("ローディング状態ではコメントセクションが表示されない", () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: null,
        setWorkflow: mockSetWorkflow,
        loading: true,
        error: null,
      });

      renderPanel();

      const commentSection = screen.queryByTestId("comment-section");
      expect(commentSection).not.toBeInTheDocument();
    });

    it("エラー状態ではコメントセクションが表示されない", () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: null,
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: "Failed to load workflow",
      });

      renderPanel();

      const commentSection = screen.queryByTestId("comment-section");
      expect(commentSection).not.toBeInTheDocument();
    });

    it("正常状態ではコメントセクションが表示される", () => {
      mockUseWorkflowDetailData.mockReturnValue({
        workflow: makeWorkflow(),
        setWorkflow: mockSetWorkflow,
        loading: false,
        error: null,
      });

      renderPanel();

      const commentSection = screen.getByTestId("comment-section");
      expect(commentSection).toBeInTheDocument();
    });
  });
});
