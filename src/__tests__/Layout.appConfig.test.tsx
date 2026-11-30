import { AppConfigProvider } from "@app/providers/app-config/AppConfigProvider";
import { appConfigApi } from "@entities/app-config/api/appConfigApi";
import { configureStore } from "@reduxjs/toolkit";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";
import { act, render, screen, waitFor } from "@testing-library/react";
import { Provider } from "react-redux";
import { MemoryRouter, Route, Routes } from "react-router-dom";

import { RestTimeMessage } from "../features/attendance/time-recorder/ui/RestTimeMessage";
import Layout from "../Layout";

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));
jest.mock("@shared/api/amplify/configAdapter", () => ({
  getConfiguredGraphQLAuthMode: jest.fn(() => "apiKey"),
}));
jest.mock("@entities/operation-log/model/canonicalOperationLog", () => ({
  logOperationEvent: jest.fn(),
}));
jest.mock("@app/providers/session/useSession", () => ({
  useSession: jest.fn(() => ({
    authStatus: "authenticated",
    cognitoUser: { emailVerified: true },
    isAuthenticated: true,
    isLoading: false,
    hasRole: () => false,
    signOut: jest.fn(),
  })),
}));
jest.mock("@entities/attendance/model/useCloseDates", () => ({
  __esModule: true,
  default: () => ({ closeDates: [], loading: false, error: null }),
}));
jest.mock("aws-amplify/utils", () => ({
  Hub: { listen: jest.fn(() => jest.fn()) },
}));
jest.mock("@/router/routePreloaders", () => ({
  scheduleIdleRoutePreload: jest.fn(),
}));
jest.mock("@/widgets/layout/header/Header", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/widgets/layout/footer/Footer", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("@/widgets/feedback/notification/NotificationViewport", () => ({
  __esModule: true,
  default: () => null,
}));

const mockGraphql = jest.mocked(graphqlClient.graphql);
const mockGetConfiguredGraphQLAuthMode = jest.requireMock(
  "@shared/api/amplify/configAdapter",
).getConfiguredGraphQLAuthMode as jest.Mock<"apiKey" | "userPool", []>;
const mockUseSession = jest.requireMock("@app/providers/session/useSession")
  .useSession as jest.Mock<{ isAuthenticated: boolean }, []>;

const authenticatedSession = {
  authStatus: "authenticated",
  cognitoUser: { emailVerified: true },
  isAuthenticated: true,
  isLoading: false,
  hasRole: () => false,
  signOut: jest.fn(),
};

const createTestStore = () =>
  configureStore({
    reducer: { [appConfigApi.reducerPath]: appConfigApi.reducer },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().concat(appConfigApi.middleware),
  });

describe("Layout AppConfig bootstrap", () => {
  beforeEach(() => {
    mockGetConfiguredGraphQLAuthMode.mockReturnValue("apiKey");
    mockUseSession.mockReturnValue(authenticatedSession);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each([
    ["認可エラー", { data: {}, errors: [{ message: "Not Authorized" }] }],
    ["設定0件", { data: { listAppConfigs: { items: [] } } }],
  ])("%sの場合、昼休憩表示のマウントで設定の再取得を繰り返さないこと", async (_label, response) => {
    const store = createTestStore();
    // Bound a failing implementation's retries without contacting AWS.
    mockGraphql.mockImplementation(() => {
      if (mockGraphql.mock.calls.length > 3) {
        return new Promise<never>(() => {});
      }
      if ("errors" in response) {
        return Promise.reject(response);
      }
      return Promise.resolve(response);
    });

    const { unmount } = render(
      <Provider store={store}>
        <AppConfigProvider>
          <MemoryRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route index element={<RestTimeMessage />} />
              </Route>
            </Routes>
          </MemoryRouter>
        </AppConfigProvider>
      </Provider>,
    );

    try {
      await act(async () => {
        await store.dispatch(
          appConfigApi.endpoints.getAppConfig.initiate({ name: "default" }),
        );
      });
      await waitFor(() => {
        expect(mockGraphql).toHaveBeenCalledTimes(1);
        expect(screen.getByTestId("rest-time-message-autostamp"))
          .toHaveTextContent("12:00〜13:00");
        expect(screen.queryByTestId("layout-loading-message")).not.toBeInTheDocument();
      });
    } finally {
      unmount();
      store.dispatch(appConfigApi.util.resetApiState());
    }
  });

  it("Gen2 では未認証中の取得を保留し、認証後に User Pool で取得すること", async () => {
    mockGetConfiguredGraphQLAuthMode.mockReturnValue("userPool");
    mockUseSession.mockReturnValue({
      ...authenticatedSession,
      isAuthenticated: false,
    });
    mockGraphql.mockResolvedValue({
      data: { listAppConfigs: { items: [], nextToken: null } },
    });
    const store = createTestStore();
    const tree = () => (
      <Provider store={store}>
        <AppConfigProvider>
          <div />
        </AppConfigProvider>
      </Provider>
    );
    const { rerender, unmount } = render(tree());

    try {
      expect(mockGraphql).not.toHaveBeenCalled();

      mockUseSession.mockReturnValue(authenticatedSession);
      rerender(tree());

      await waitFor(() => {
        expect(mockGraphql).toHaveBeenCalledWith(
          expect.objectContaining({ authMode: "userPool" }),
        );
      });
    } finally {
      unmount();
      store.dispatch(appConfigApi.util.resetApiState());
    }
  });
});
