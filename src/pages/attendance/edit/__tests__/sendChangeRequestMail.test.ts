import type { CognitoUser } from "@entities/staff/model/useCognitoUser";
import type { StaffType } from "@entities/staff/model/useStaffs/useStaffs";
import { sendAdminNotificationMail } from "@shared/lib/mail/adminNotification";
import dayjs from "dayjs";

import sendChangeRequestMail from "../sendChangeRequestMail";

jest.mock("@shared/lib/mail/adminNotification", () => ({
  sendAdminNotificationMail: jest.fn().mockResolvedValue(undefined),
  formatStaffDisplayName: jest.fn(
    (family?: string | null, given?: string | null) => `${family ?? ""}${given ?? ""}`,
  ),
}));

const mockSendAdminNotificationMail = sendAdminNotificationMail as jest.Mock;

const BASE_PATH = "https://example.com";

const makeCognitoUser = (
  overrides: Partial<CognitoUser> = {},
): CognitoUser =>
  ({
    id: "staff-001",
    familyName: "山田",
    givenName: "太郎",
    ...overrides,
  }) as CognitoUser;

describe("sendChangeRequestMail", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.VITE_BASE_PATH = BASE_PATH;
  });

  afterEach(() => {
    delete process.env.VITE_BASE_PATH;
  });

  it("VITE_BASE_PATH が未設定の場合はエラーをスローすること", () => {
    delete process.env.VITE_BASE_PATH;

    expect(() =>
      sendChangeRequestMail(
        makeCognitoUser(),
        dayjs("2024-05-10"),
        [] as StaffType[],
        "コメント",
      ),
    ).toThrow();
    expect(mockSendAdminNotificationMail).not.toHaveBeenCalled();
  });

  it("正常系: sendAdminNotificationMail を件名・本文・URLとともに呼び出すこと", () => {
    sendChangeRequestMail(
      makeCognitoUser(),
      dayjs("2024-05-10"),
      [] as StaffType[],
      "遅刻したため",
    );

    expect(mockSendAdminNotificationMail).toHaveBeenCalledTimes(1);
    const { subject, body } = mockSendAdminNotificationMail.mock.calls[0][0];
    expect(subject).toContain("勤怠の変更リクエストが申請されました");
    expect(subject).toContain("2024/05/10");
    expect(body).toContain("山田太郎 さん");
    expect(body).toContain("遅刻したため");
    expect(body).toContain(`${BASE_PATH}/admin/attendances/edit/20240510/staff-001`);
  });

  it("staffComment が未指定の場合はコメントなしの文言を使用すること", () => {
    sendChangeRequestMail(
      makeCognitoUser(),
      dayjs("2024-05-10"),
      [] as StaffType[],
      undefined,
    );

    const { body } = mockSendAdminNotificationMail.mock.calls[0][0];
    expect(body).toContain("コメントはありません");
  });

  it("sendAdminNotificationMail が失敗した場合はエラーが伝播すること", async () => {
    mockSendAdminNotificationMail.mockRejectedValueOnce(new Error("send failed"));

    await expect(
      sendChangeRequestMail(
        makeCognitoUser(),
        dayjs("2024-05-10"),
        [] as StaffType[],
        "コメント",
      ),
    ).rejects.toThrow("send failed");
  });
});
