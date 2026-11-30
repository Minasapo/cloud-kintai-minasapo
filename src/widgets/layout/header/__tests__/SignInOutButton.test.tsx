import { createMockUser, renderWithProviders } from "@shared/test-utils";
import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SignInOutButton } from "../SignInOutButton";

describe("SignInOutButton", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    { label: "氏名がある", cognitoUser: createMockUser() },
    { label: "氏名がない", cognitoUser: createMockUser({ familyName: "", givenName: "" }) },
    { label: "権限がない", cognitoUser: createMockUser({ roles: [] }) },
    { label: "ユーザー情報の取得に失敗した", cognitoUser: null },
    { label: "ユーザー情報を取得中の", cognitoUser: undefined },
  ])("認証済みで$label場合、ログアウトできること", async ({ cognitoUser }) => {
    const user = userEvent.setup();
    const signOut = jest.fn();
    renderWithProviders(<SignInOutButton />, {
      authContext: { authStatus: "authenticated", cognitoUser, signOut },
    });

    await user.click(screen.getByRole("button", { name: "ログアウト" }));

    expect(signOut).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: /^ログイン$/ })).not.toBeInTheDocument();
  });

  it("氏名がある場合、プロフィールへのリンクを表示すること", () => {
    renderWithProviders(<SignInOutButton />);

    expect(screen.getByRole("link", { name: "account" })).toHaveAttribute("href", "/profile");
  });

  it("未認証の場合、ログインできること", async () => {
    const user = userEvent.setup();
    const signIn = jest.fn();
    renderWithProviders(<SignInOutButton />, {
      authContext: {
        authStatus: "unauthenticated",
        cognitoUser: null,
        signIn,
      },
    });

    await user.click(screen.getByRole("button", { name: /^ログイン$/ }));

    expect(signIn).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "ログアウト" })).not.toBeInTheDocument();
  });

  it("認証状態を確認中の場合、ログインとログアウトを表示しないこと", () => {
    renderWithProviders(<SignInOutButton />, {
      authContext: { authStatus: "configuring" },
    });

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "account" })).not.toBeInTheDocument();
  });
});
