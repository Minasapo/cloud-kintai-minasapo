import { SessionAccessBoundary } from "@app/providers/session/SessionAccessBoundary";
import { SessionEmailVerificationBoundary } from "@app/providers/session/SessionEmailVerificationBoundary";
import { SessionProvider } from "@app/providers/session/SessionProvider";
import { useAuthenticator } from "@aws-amplify/ui-react";
import { StaffRole } from "@entities/staff/lib/staffRoleMapping";
import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import { fetchAuthSession } from "aws-amplify/auth";
import { Hub } from "aws-amplify/utils";

import useCognitoUser, { mapTokenCognitoGroupsToRoles } from "../useCognitoUser";

jest.mock("@aws-amplify/ui-react", () => ({
  useAuthenticator: jest.fn(),
}));
jest.mock("aws-amplify/auth", () => ({
  fetchAuthSession: jest.fn(),
}));
jest.mock("aws-amplify/utils", () => ({
  Hub: { listen: jest.fn(() => jest.fn()) },
}));

const mockAuthenticator =
  jest.mocked<() => Partial<ReturnType<typeof useAuthenticator>>>(useAuthenticator);
const mockFetchAuthSession = jest.mocked(fetchAuthSession);

function createSession(sub = "test-user", groups: string[] = [], emailVerified = true) {
  return {
    tokens: {
      idToken: {
        payload: { sub, email_verified: emailVerified, "cognito:groups": groups },
        toString: () => "test-id-token",
      },
      accessToken: { payload: { sub }, toString: () => "test-access-token" },
    },
  } satisfies Awaited<ReturnType<typeof fetchAuthSession>>;
}

describe("useCognitoUser", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockAuthenticator.mockReturnValue({
      authStatus: "authenticated",
      user: { userId: "test-user", username: "test-user" },
    });
    mockFetchAuthSession.mockResolvedValue(createSession());
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("認証済みでユーザー情報が未反映の場合、トークンから本人と権限を取得すること", async () => {
    mockAuthenticator.mockReturnValue({
      authStatus: "authenticated",
      user: undefined,
    });
    mockFetchAuthSession.mockResolvedValue(createSession("test-user", ["Staff"]));

    const { result } = renderHook(() => useCognitoUser());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mockFetchAuthSession).toHaveBeenCalledTimes(1);
    expect(result.current.cognitoUser?.id).toBe("test-user");
    expect(result.current.isCognitoUserRole(StaffRole.STAFF)).toBe(true);
  });

  it("認証済みでユーザー情報が未反映の場合、Staffトークンで業務画面に進めること", async () => {
    mockAuthenticator.mockReturnValue({
      authStatus: "authenticated",
      user: undefined,
    });
    mockFetchAuthSession.mockResolvedValue(createSession("test-user", ["Staff"]));

    render(
      <SessionProvider>
        <SessionAccessBoundary>
          <div>業務画面</div>
        </SessionAccessBoundary>
      </SessionProvider>,
    );

    expect(await screen.findByText("業務画面")).toBeInTheDocument();
    expect(screen.queryByText(/利用権限が設定されていません/)).not.toBeInTheDocument();
  });

  it("未認証でユーザー情報がない場合、トークンを取得せず本人情報を解除すること", async () => {
    mockAuthenticator.mockReturnValue({
      authStatus: "unauthenticated",
      user: undefined,
    });

    const { result } = renderHook(() => useCognitoUser());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(mockFetchAuthSession).not.toHaveBeenCalled();
    expect(result.current.cognitoUser).toBeNull();
    expect(result.current.isCognitoUserRole(StaffRole.STAFF)).toBe(false);
  });

  it("認証済みでもIDトークンがない場合、エラーを記録して権限を付与しないこと", async () => {
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    mockAuthenticator.mockReturnValue({
      authStatus: "authenticated",
      user: undefined,
    });
    mockFetchAuthSession.mockResolvedValue({});

    const { result } = renderHook(() => useCognitoUser());

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(logError).toHaveBeenCalled();
    expect(result.current.cognitoUser).toBeNull();
    expect(result.current.isCognitoUserRole(StaffRole.STAFF)).toBe(false);
  });

  it("同一ユーザーのオブジェクト参照だけが変わった場合、セッション再取得とローディングを繰り返さないこと", async () => {
    const { result, rerender } = renderHook(() => useCognitoUser());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const resolvedUser = result.current.cognitoUser;
    const roleCheck = result.current.isCognitoUserRole;

    mockAuthenticator.mockReturnValue({
      authStatus: "authenticated",
      user: { userId: "test-user", username: "test-user" },
    });
    await act(async () => { rerender(); });

    expect(mockFetchAuthSession).toHaveBeenCalledTimes(1);
    expect(result.current.loading).toBe(false);
    expect(result.current.cognitoUser).toBe(resolvedUser);
    expect(result.current.isCognitoUserRole).toBe(roleCheck);
  });

  it("別ユーザーへ変更された場合、新しいセッションを取得すること", async () => {
    const { result, rerender } = renderHook(() => useCognitoUser());
    await waitFor(() => expect(result.current.loading).toBe(false));
    mockAuthenticator.mockReturnValue({
      authStatus: "authenticated",
      user: { userId: "other-user", username: "other-user" },
    });
    mockFetchAuthSession.mockResolvedValue(createSession("other-user", ["Staff"]));
    rerender();
    await waitFor(() => expect(result.current.cognitoUser?.id).toBe("other-user"));
    expect(mockFetchAuthSession).toHaveBeenCalledTimes(2);
    expect(result.current.isCognitoUserRole(StaffRole.STAFF)).toBe(true);
  });

  it("トークン更新の場合、新しいグループを反映し購読を解除すること", async () => {
    const unsubscribe = jest.fn();
    jest.mocked(Hub.listen).mockReturnValue(unsubscribe);
    const { result, unmount } = renderHook(() => useCognitoUser());
    await waitFor(() => expect(result.current.loading).toBe(false));
    mockFetchAuthSession.mockResolvedValue(createSession("test-user", ["Admin"]));
    const listener = jest.mocked(Hub.listen).mock.calls[0][1];
    await act(async () => {
      listener({ channel: "auth", payload: { event: "tokenRefresh" } });
    });
    expect(result.current.isCognitoUserRole(StaffRole.ADMIN)).toBe(true);
    unmount();
    expect(unsubscribe).toHaveBeenCalledTimes(1);
  });

  it("メール認証後にトークンが更新された場合、共通ゲートを解除して業務画面に進めること", async () => {
    mockFetchAuthSession.mockResolvedValue(createSession("test-user", ["Staff"], false));
    render(
      <SessionProvider>
        <SessionEmailVerificationBoundary>
          <SessionAccessBoundary>
            <div>業務画面</div>
          </SessionAccessBoundary>
        </SessionEmailVerificationBoundary>
      </SessionProvider>,
    );
    expect(await screen.findByRole("heading", { name: "メールアドレスを確認してください" })).toBeInTheDocument();
    expect(screen.queryByText("業務画面")).not.toBeInTheDocument();

    mockFetchAuthSession.mockResolvedValue(createSession("test-user", ["Staff"], true));
    const listener = jest.mocked(Hub.listen).mock.calls.at(-1)![1];
    await act(async () => {
      listener({ channel: "auth", payload: { event: "tokenRefresh" } });
    });

    expect(await screen.findByText("業務画面")).toBeInTheDocument();
    expect(screen.queryByRole("heading", { name: "メールアドレスを確認してください" })).not.toBeInTheDocument();
  });

  it("バックグラウンドのトークン更新中は業務画面をローディングに戻さず重複取得しないこと", async () => {
    const { result } = renderHook(() => useCognitoUser());
    await waitFor(() => expect(result.current.loading).toBe(false));
    const previousUser = result.current.cognitoUser;
    let finishRefresh!: (session: Awaited<ReturnType<typeof fetchAuthSession>>) => void;
    mockFetchAuthSession.mockImplementationOnce(() => new Promise((resolve) => {
      finishRefresh = resolve;
    }));
    const listener = jest.mocked(Hub.listen).mock.calls.at(-1)![1];
    act(() => {
      listener({ channel: "auth", payload: { event: "tokenRefresh" } });
    });
    expect(result.current.loading).toBe(false);
    act(() => {
      listener({ channel: "auth", payload: { event: "tokenRefresh" } });
    });
    expect(mockFetchAuthSession).toHaveBeenCalledTimes(2);
    await act(async () => { finishRefresh(createSession()); });
    expect(result.current.cognitoUser).toBe(previousUser);
  });
});

describe("mapTokenCognitoGroupsToRoles", () => {
  it("トークングループが空の場合は Guest を返すこと", () => {
    expect(mapTokenCognitoGroupsToRoles([])).toEqual([StaffRole.GUEST]);
  });

  it("トークングループの未知値は Guest にフォールバックすること", () => {
    expect(mapTokenCognitoGroupsToRoles(["Unknown", "Operator"])).toEqual([
      StaffRole.GUEST,
      StaffRole.OPERATOR,
    ]);
  });
});
