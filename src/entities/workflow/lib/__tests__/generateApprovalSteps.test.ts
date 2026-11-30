import { ApprovalStatus, ApproverSettingMode } from "@shared/api/graphql/types";

import { generateApprovalSteps } from "../generateApprovalSteps";

describe("generateApprovalSteps", () => {
  beforeEach(() => {
    jest.spyOn(Date, "now").mockReturnValue(1234567890);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  const staffs = [
    {
      id: "applicant-1",
      cognitoUserId: "applicant-cognito",
    },
    {
      id: "approver-1",
      cognitoUserId: "approver-cognito-1",
    },
    {
      id: "approver-2",
      cognitoUserId: "approver-cognito-2",
    },
  ];

  it("単一承認者が Cognito ID で設定されている場合、スタッフ ID に変換して承認ステップを作成すること", () => {
    const result = generateApprovalSteps(
      {
        id: "applicant-1",
        approverSetting: ApproverSettingMode.SINGLE,
        approverSingle: "approver-cognito-1",
      },
      staffs,
    );

    expect(result).toEqual({
      approvalSteps: [
        {
          id: "s-0-1234567890",
          approverStaffId: "approver-1",
          decisionStatus: ApprovalStatus.PENDING,
          approverComment: null,
          decisionTimestamp: null,
          stepOrder: 0,
        },
      ],
      assignedApproverStaffIds: ["approver-1"],
    });
  });

  it("複数承認者の場合、空の承認者を除外して順序付きステップを作成すること", () => {
    const result = generateApprovalSteps(
      {
        id: "applicant-1",
        approverSetting: ApproverSettingMode.MULTIPLE,
        approverMultiple: [
          "approver-cognito-1",
          null,
          "approver-2",
          "external-approver",
        ],
      },
      staffs,
    );

    expect(result.approvalSteps).toEqual([
      expect.objectContaining({
        id: "s-0-1234567890",
        approverStaffId: "approver-1",
        stepOrder: 0,
      }),
      expect.objectContaining({
        id: "s-2-1234567890",
        approverStaffId: "approver-2",
        stepOrder: 2,
      }),
      expect.objectContaining({
        id: "s-3-1234567890",
        approverStaffId: "external-approver",
        stepOrder: 3,
      }),
    ]);
    expect(result.assignedApproverStaffIds).toEqual([
      "approver-1",
      "approver-2",
      "external-approver",
    ]);
  });

  it("管理者承認設定の場合、ADMINS の承認ステップを作成すること", () => {
    const result = generateApprovalSteps(
      {
        id: "applicant-1",
        approverSetting: ApproverSettingMode.ADMINS,
      },
      staffs,
    );

    expect(result.approvalSteps).toEqual([
      expect.objectContaining({
        id: "s-admin-1234567890",
        approverStaffId: "ADMINS",
        stepOrder: 0,
      }),
    ]);
    expect(result.assignedApproverStaffIds).toEqual(["ADMINS"]);
  });

  it("承認者設定がない場合、空の承認ステップを返すこと", () => {
    const result = generateApprovalSteps(
      {
        id: "applicant-1",
        approverSetting: null,
      },
      staffs,
    );

    expect(result).toEqual({
      approvalSteps: [],
      assignedApproverStaffIds: [],
    });
  });
});
