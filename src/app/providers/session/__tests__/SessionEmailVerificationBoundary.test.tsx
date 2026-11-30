import { StaffRole } from "@entities/staff/lib/staffRoleMapping";
import { createMockUser, renderWithProviders } from "@shared/test-utils";
import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  confirmUserAttribute,
  fetchAuthSession,
  sendUserAttributeVerificationCode,
} from "aws-amplify/auth";

import { SessionEmailVerificationBoundary } from "../SessionEmailVerificationBoundary";
import { useSession } from "../useSession";

jest.mock("../useSession");
jest.mock("aws-amplify/auth", () => ({
  confirmUserAttribute: jest.fn(),
  fetchAuthSession: jest.fn(),
  sendUserAttributeVerificationCode: jest.fn(),
}));

const mockUseSession = jest.mocked(useSession);
const mockSendCode = jest.mocked(sendUserAttributeVerificationCode);
const mockConfirmCode = jest.mocked(confirmUserAttribute);
const mockFetchSession = jest.mocked(fetchAuthSession);
const mockSignOut = jest.fn();
const mockBusinessMount = jest.fn();
const delivery = { destination: "t***@example.com", deliveryMedium: "EMAIL", attributeName: "email" } as const;

function BusinessProviders() {
  mockBusinessMount();
  return <div>業務画面</div>;
}

function setSession(overrides: Partial<ReturnType<typeof useSession>> = {}) {
  mockUseSession.mockReturnValue({
    session: { roles: [StaffRole.STAFF] },
    roles: [StaffRole.STAFF],
    isAuthenticated: true,
    isLoading: false,
    authStatus: "authenticated",
    cognitoUser: createMockUser({ emailVerified: false }),
    signIn: jest.fn(),
    signOut: mockSignOut,
    hasRole: (role) => role === StaffRole.STAFF,
    isCognitoUserRole: (role) => role === StaffRole.STAFF,
    ...overrides,
  });
}

function setup() {
  return renderWithProviders(
    <SessionEmailVerificationBoundary>
      <BusinessProviders />
    </SessionEmailVerificationBoundary>,
  );
}

async function sendCode() {
  const user = userEvent.setup();
  await user.click(screen.getByRole("button", { name: "確認コードを送信" }));
  await screen.findByRole("textbox", { name: "確認コード" });
  return user;
}

describe("SessionEmailVerificationBoundary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, "error").mockImplementation(() => {});
    mockSendCode.mockResolvedValue(delivery);
    mockConfirmCode.mockResolvedValue(undefined);
    mockFetchSession.mockResolvedValue({
      tokens: {
        idToken: {
          payload: { sub: "mock-user-id", email_verified: true },
          toString: () => "test-id-token",
        },
        accessToken: { payload: { sub: "mock-user-id" }, toString: () => "test-access-token" },
      },
    });
    mockSignOut.mockResolvedValue(undefined);
    setSession();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("メール未確認の場合、業務処理を起動せず確認画面を表示し、自動送信しないこと", () => {
    setup();

    expect(screen.getByRole("heading", { name: "メールアドレスを確認してください" })).toBeInTheDocument();
    expect(mockBusinessMount).not.toHaveBeenCalled();
    expect(mockSendCode).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "スキップ" })).not.toBeInTheDocument();
  });

  it.each([
    { label: "メール確認済み", overrides: { cognitoUser: createMockUser() } },
    { label: "未ログイン", overrides: { authStatus: "unauthenticated" as const, cognitoUser: null } },
  ])("$labelの場合、既存の画面を表示すること", ({ overrides }) => {
    setSession(overrides);
    setup();

    expect(screen.getByText("業務画面")).toBeInTheDocument();
    expect(mockSendCode).not.toHaveBeenCalled();
  });

  it.each([
    { authStatus: "configuring" as const, isLoading: false },
    { authStatus: "authenticated" as const, isLoading: true },
  ])("認証状態を確認中の$authStatusの場合、業務処理を開始しないこと", (overrides) => {
    setSession(overrides);
    setup();

    expect(screen.getByText("メール認証の状態を確認しています...")).toBeInTheDocument();
    expect(mockBusinessMount).not.toHaveBeenCalled();
  });

  it("送信を押した場合、メール用の確認コードを送信して入力欄を表示すること", async () => {
    setup();
    await sendCode();

    expect(mockSendCode).toHaveBeenCalledWith({ userAttributeKey: "email" });
    expect(screen.getByRole("status")).toHaveTextContent("t***@example.com");
    expect(screen.getByRole("button", { name: "コードを確認" })).toBeDisabled();
    expect(mockBusinessMount).not.toHaveBeenCalled();
  });

  it("送信中の場合、二重送信を防ぐこと", async () => {
    let complete!: (value: typeof delivery) => void;
    mockSendCode.mockImplementationOnce(() => new Promise((resolve) => { complete = resolve; }));
    setup();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "確認コードを送信" }));

    expect(screen.getByRole("button", { name: "確認コードを送信" })).toBeDisabled();
    expect(mockSendCode).toHaveBeenCalledTimes(1);
    await act(async () => { complete(delivery); });
  });

  it("コードを確認した場合、セッションを更新し、確認済み状態の反映後に業務画面を表示すること", async () => {
    const view = setup();
    const user = await sendCode();
    await user.type(screen.getByRole("textbox", { name: "確認コード" }), "123456");
    await user.click(screen.getByRole("button", { name: "コードを確認" }));

    expect(mockConfirmCode).toHaveBeenCalledWith({
      userAttributeKey: "email",
      confirmationCode: "123456",
    });
    expect(mockFetchSession).toHaveBeenCalledWith({ forceRefresh: true });
    expect(mockBusinessMount).not.toHaveBeenCalled();

    setSession({ cognitoUser: createMockUser() });
    view.rerender(
      <SessionEmailVerificationBoundary>
        <BusinessProviders />
      </SessionEmailVerificationBoundary>,
    );
    expect(screen.getByText("業務画面")).toBeInTheDocument();
  });

  it.each([
    ["CodeMismatchException", "確認コードが正しくありません"],
    ["ExpiredCodeException", "確認コードの有効期限が切れています"],
    ["LimitExceededException", "試行回数の上限に達しました"],
  ])("コード確認で%sの場合、理由を表示して業務画面には進めないこと", async (name, message) => {
    mockConfirmCode.mockRejectedValueOnce(Object.assign(new Error("verification failed"), { name }));
    setup();
    const user = await sendCode();
    await user.type(screen.getByRole("textbox", { name: "確認コード" }), "123456");
    await user.click(screen.getByRole("button", { name: "コードを確認" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(message);
    expect(mockFetchSession).not.toHaveBeenCalled();
    expect(mockBusinessMount).not.toHaveBeenCalled();
    expect(console.error).toHaveBeenCalled();
  });

  it("送信に失敗した場合、エラーを表示して送信を再試行できること", async () => {
    mockSendCode.mockRejectedValueOnce(new Error("network failure"));
    setup();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "確認コードを送信" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("確認メールを送信できませんでした");
    await user.click(screen.getByRole("button", { name: "確認コードを送信" }));
    expect(await screen.findByRole("textbox", { name: "確認コード" })).toBeInTheDocument();
    expect(mockSendCode).toHaveBeenCalledTimes(2);
  });

  it("再送信した場合、コード入力をクリアして新しいコードを入力できること", async () => {
    setup();
    const user = await sendCode();
    await user.type(screen.getByRole("textbox", { name: "確認コード" }), "123456");
    await user.click(screen.getByRole("button", { name: "コードを再送信" }));

    await waitFor(() => expect(screen.getByRole("textbox", { name: "確認コード" })).toHaveValue(""));
    expect(mockSendCode).toHaveBeenCalledTimes(2);
  });

  it("コード確認後の更新に失敗した場合、コードを再確認せずセッション更新を再試行できること", async () => {
    mockFetchSession.mockRejectedValueOnce(new Error("network failure"));
    setup();
    const user = await sendCode();
    await user.type(screen.getByRole("textbox", { name: "確認コード" }), "123456");
    await user.click(screen.getByRole("button", { name: "コードを確認" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("メール認証の反映を確認できませんでした");
    await user.click(screen.getByRole("button", { name: "認証状態を再確認" }));
    expect(mockConfirmCode).toHaveBeenCalledTimes(1);
    expect(mockFetchSession).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(mockBusinessMount).not.toHaveBeenCalled();
  });

  it.each([
    { label: "未確認トークン", payload: { sub: "mock-user-id", email_verified: false } },
    { label: "別ユーザーのトークン", payload: { sub: "another-user", email_verified: true } },
    { label: "トークンなし", payload: undefined },
  ])("更新結果が$labelの場合、エラーを表示し業務画面へ進めないこと", async ({ payload }) => {
    mockFetchSession.mockResolvedValueOnce(
      payload ? {
        tokens: {
          idToken: { payload, toString: () => "test-id-token" },
          accessToken: { payload: { sub: payload.sub }, toString: () => "test-access-token" },
        },
      } : {},
    );
    setup();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "認証状態を再確認" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("メール認証済みの状態を確認できませんでした");
    expect(mockBusinessMount).not.toHaveBeenCalled();
  });

  it("メールアドレスがない場合、管理者への確認案内を表示して送信を無効にすること", () => {
    setSession({ cognitoUser: createMockUser({ emailVerified: false, mailAddress: "" }) });
    setup();

    expect(screen.getByRole("alert")).toHaveTextContent("メールアドレスを取得できません");
    expect(screen.getByRole("button", { name: "確認コードを送信" })).toBeDisabled();
  });

  it("ユーザーが切り替わった場合、前のユーザーのコード入力状態を引き継がないこと", async () => {
    const view = setup();
    await sendCode();
    setSession({ cognitoUser: createMockUser({ id: "another-user", emailVerified: false }) });
    view.rerender(
      <SessionEmailVerificationBoundary>
        <BusinessProviders />
      </SessionEmailVerificationBoundary>,
    );

    expect(screen.getByRole("button", { name: "確認コードを送信" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox", { name: "確認コード" })).not.toBeInTheDocument();
  });

  it("未確認でもログアウトでき、失敗した場合は再試行できること", async () => {
    mockSignOut.mockRejectedValueOnce(new Error("network failure"));
    setup();
    const user = userEvent.setup();
    await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);

    expect(await screen.findByRole("alert")).toHaveTextContent("ログアウトに失敗しました");
    await user.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
    expect(mockSignOut).toHaveBeenCalledTimes(2);
  });
});
