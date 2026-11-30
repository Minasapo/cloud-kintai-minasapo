import { StaffRole } from "@entities/staff/lib/staffRoleMapping";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { SessionAccessBoundary } from "../SessionAccessBoundary";
import { useSession } from "../useSession";

jest.mock("../useSession");
jest.mock("@shared/ui/button", () => ({
  AppButton: ({ children, onClick }: {
    children: React.ReactNode;
    onClick: () => void;
  }) => <button onClick={onClick}>{children}</button>,
}));

const mockUseSession = jest.mocked(useSession);
const mockSignOut = jest.fn();
const mockBusinessMount = jest.fn();

function BusinessProviders() {
  mockBusinessMount();
  return <div>業務画面</div>;
}

function setup(roles: StaffRole[], overrides: Partial<ReturnType<typeof useSession>> = {}) {
  mockUseSession.mockReturnValue({
    session: { roles },
    roles,
    isAuthenticated: true,
    signIn: jest.fn(),
    isCognitoUserRole: (role: StaffRole) => roles.includes(role),
    authStatus: "authenticated",
    isLoading: false,
    hasRole: (role: StaffRole) => roles.includes(role),
    signOut: mockSignOut,
    ...overrides,
  });
  return render(
    <SessionAccessBoundary>
      <BusinessProviders />
    </SessionAccessBoundary>,
  );
}

describe("SessionAccessBoundary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it.each([{ roles: [] }, { roles: [StaffRole.GUEST] }, { roles: [StaffRole.NONE] }])(
    "業務ロールが $roles の場合、業務データ取得元をマウントせず権限なしを表示すること",
    ({ roles }) => {
      setup(roles);
      expect(screen.getByRole("alert")).toHaveTextContent("利用権限が設定されていません");
      const header = screen.getByRole("banner");
      expect(within(header).getAllByAltText("クラウド勤怠のロゴ").length).toBeGreaterThan(0);
      expect(within(header).getAllByRole("button", { name: "ログアウト" }).length).toBeGreaterThan(0);
      expect(screen.getByText("© 2026 Virtual Tech Japan Inc.")).toBeInTheDocument();
      expect(mockBusinessMount).not.toHaveBeenCalled();
    },
  );

  it.each([StaffRole.STAFF, StaffRole.ADMIN, StaffRole.STAFF_ADMIN, StaffRole.OPERATOR])(
    "%s 権限がある場合、既存の業務画面を表示すること",
    (role) => {
      setup([role]);
      expect(screen.getByText("業務画面")).toBeInTheDocument();
    },
  );

  it("セッション確認中の場合、業務データ取得元をマウントしないこと", () => {
    setup([], { isLoading: true });
    expect(mockBusinessMount).not.toHaveBeenCalled();
    expect(screen.getByText("利用権限を確認しています...")).toBeInTheDocument();
  });

  it("未認証の場合、ログイン用のルーターを表示できること", () => {
    setup([], { authStatus: "unauthenticated" });
    expect(screen.getByText("業務画面")).toBeInTheDocument();
  });

  it("権限なし画面でログアウトを押した場合、サインアウトすること", async () => {
    setup([]);
    await userEvent.click(screen.getAllByRole("button", { name: "ログアウト" })[0]);
    expect(mockSignOut).toHaveBeenCalledTimes(1);
  });
});
