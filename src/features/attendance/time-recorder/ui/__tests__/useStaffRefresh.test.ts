import fetchStaff from "@entities/staff/model/useStaff/fetchStaff";
import type { Staff } from "@shared/api/graphql/types";
import { pushNotification } from "@shared/lib/store/notificationSlice";
import { createMockStaff } from "@shared/test-utils";
import { act, renderHook } from "@testing-library/react";

import { useStaffRefresh } from "../useStaffRefresh";

jest.mock("@entities/staff/model/useStaff/fetchStaff", () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock("@shared/lib/logger", () => ({
  Logger: jest.fn().mockImplementation(() => ({ error: jest.fn() })),
}));

const mockFetchStaff = jest.mocked(fetchStaff);
const dispatch = jest.fn();
const staff: Staff & { attendanceManagementEnabled: boolean } = {
  __typename: "Staff",
  ...createMockStaff({ cognitoUserId: "user-1" }),
  externalLinks: null,
  attendanceManagementEnabled: true,
};

describe("useStaffRefresh", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("再取得に失敗した場合、以前のスタッフ情報を破棄してエラーを通知すること", async () => {
    mockFetchStaff
      .mockResolvedValueOnce(staff)
      .mockRejectedValueOnce(new Error("not registered"));
    const { result } = renderHook(() =>
      useStaffRefresh({ cognitoId: "user-1", dispatch }),
    );

    await act(() => result.current.refreshStaff());
    expect(result.current.staff).toEqual(staff);

    await act(() => result.current.refreshStaff());
    expect(result.current.staff).toBeUndefined();
    expect(result.current.staffError).toBe(true);
    expect(result.current.staffLoading).toBe(false);
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        type: pushNotification.type,
        payload: expect.objectContaining({
          tone: "error",
          message: expect.any(String),
        }),
      }),
    );
  });

  it("ログインユーザーが切り替わった場合、前のユーザーのスタッフ情報を返さないこと", async () => {
    mockFetchStaff.mockResolvedValueOnce(staff);
    const { result, rerender } = renderHook(
      ({ cognitoId }) => useStaffRefresh({ cognitoId, dispatch }),
      { initialProps: { cognitoId: "user-1" } },
    );

    await act(() => result.current.refreshStaff());
    rerender({ cognitoId: "user-2" });

    expect(result.current.staff).toBeUndefined();
    expect(result.current.staffLoading).toBe(true);
  });

  it("古い取得結果が後から到着した場合、最新の失敗状態を上書きしないこと", async () => {
    let resolveFirst!: (value: typeof staff) => void;
    mockFetchStaff
      .mockReturnValueOnce(new Promise((resolve) => {
        resolveFirst = resolve;
      }))
      .mockRejectedValueOnce(new Error("not registered"));
    const { result } = renderHook(() =>
      useStaffRefresh({ cognitoId: "user-1", dispatch }),
    );
    let firstRequest!: Promise<void>;
    act(() => {
      firstRequest = result.current.refreshStaff();
    });
    await act(() => result.current.refreshStaff());
    await act(async () => {
      resolveFirst(staff);
      await firstRequest;
    });

    expect(result.current.staff).toBeUndefined();
    expect(result.current.staffError).toBe(true);
  });

  it("取得したスタッフが別の認証ユーザーの場合、利用可能にしないこと", async () => {
    mockFetchStaff.mockResolvedValueOnce({ ...staff, cognitoUserId: "other-user" });
    const { result } = renderHook(() =>
      useStaffRefresh({ cognitoId: "user-1", dispatch }),
    );

    await act(() => result.current.refreshStaff());

    expect(result.current.staff).toBeUndefined();
    expect(result.current.staffError).toBe(true);
    expect(dispatch).toHaveBeenCalled();
  });
});
