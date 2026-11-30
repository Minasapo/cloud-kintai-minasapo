import { AuthContext } from "@app/providers/auth/AuthContext";
import {
  AppConfigContext,
  FALLBACK_DERIVED,
} from "@entities/app-config/model/AppConfigContext";
import { StaffRole } from "@entities/staff/model/useStaffs/useStaffs";
import { screen } from "@testing-library/react";
import { useContext } from "react";
import { useSelector } from "react-redux";
import { useLocation } from "react-router-dom";

import { renderWithProviders } from "../renderWithProviders";

function ProviderProbe() {
  const auth = useContext(AuthContext);
  const appConfig = useContext(AppConfigContext);
  const location = useLocation();
  const notificationCount = useSelector(
    (state: { notifications: { items: unknown[] } }) =>
      state.notifications.items.length,
  );

  return (
    <>
      <span data-testid="path">{location.pathname}</span>
      <span data-testid="authenticated">{String(auth.isAuthenticated)}</span>
      <span data-testid="auth-status">{auth.authStatus}</span>
      <span data-testid="roles">{auth.roles?.join(",")}</span>
      <span data-testid="office-mode">
        {String(appConfig.derived?.officeMode)}
      </span>
      <span data-testid="notification-count">{notificationCount}</span>
    </>
  );
}

describe("renderWithProviders", () => {
  it("デフォルトの場合、Router・Redux・認証・アプリ設定のProviderを構成すること", () => {
    renderWithProviders(<ProviderProbe />, {
      initialEntries: ["/contract"],
    });

    expect(screen.getByTestId("path")).toHaveTextContent("/contract");
    expect(screen.getByTestId("authenticated")).toHaveTextContent("true");
    expect(screen.getByTestId("auth-status")).toHaveTextContent(
      "authenticated",
    );
    expect(screen.getByTestId("roles")).toHaveTextContent(StaffRole.STAFF);
    expect(screen.getByTestId("office-mode")).toHaveTextContent("false");
    expect(screen.getByTestId("notification-count")).toHaveTextContent("0");
  });

  it("指定した認証値とアプリ設定でデフォルト値を上書きすること", () => {
    renderWithProviders(<ProviderProbe />, {
      authContext: {
        isAuthenticated: false,
        roles: [StaffRole.ADMIN],
      },
      appConfigContext: {
        derived: {
          ...FALLBACK_DERIVED,
          officeMode: true,
        },
      },
    });

    expect(screen.getByTestId("authenticated")).toHaveTextContent("false");
    expect(screen.getByTestId("roles")).toHaveTextContent(StaffRole.ADMIN);
    expect(screen.getByTestId("auth-status")).toHaveTextContent(
      "authenticated",
    );
    expect(screen.getByTestId("office-mode")).toHaveTextContent("true");
  });
});
