import type { Staff } from "@shared/api/graphql/types";
import { createMockStaff } from "@shared/test-utils";

import fetchStaff from "../fetchStaff";

const mockGraphql = jest.fn();

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: {
    graphql: (...args: unknown[]) => mockGraphql(...args),
  },
}));

describe("fetchStaff", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it.each([{ items: [] }, { items: [null] }])(
    "有効なスタッフが0件の場合、未登録エラーを返すこと（%j）",
    async ({ items }) => {
      mockGraphql.mockResolvedValue({
        data: { staffByCognitoUserId: { items } },
      });

      await expect(fetchStaff("user-1")).rejects.toThrow(
        "スタッフが登録されていません。管理者に確認してください。",
      );
    },
  );

  it("スタッフが登録済みの場合、勤怠管理フラグを正規化して返すこと", async () => {
    const staff: Staff = {
      __typename: "Staff",
      ...createMockStaff({
        cognitoUserId: "user-1",
        attendanceManagementEnabled: null,
      }),
      externalLinks: null,
    };
    mockGraphql.mockResolvedValue({
      data: { staffByCognitoUserId: { items: [null, staff] } },
    });

    await expect(fetchStaff("user-1")).resolves.toEqual({
      ...staff,
      attendanceManagementEnabled: true,
    });
    expect(mockGraphql).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { cognitoUserId: "user-1" },
        authMode: "userPool",
      }),
    );
  });

  it("GraphQLエラーがある場合、呼び出し元へ伝えること", async () => {
    mockGraphql.mockResolvedValue({ errors: [{ message: "Access denied" }] });

    await expect(fetchStaff("user-1")).rejects.toThrow("Access denied");
  });

  it("検索結果が取得できない場合、エラーを返すこと", async () => {
    mockGraphql.mockResolvedValue({ data: {} });

    await expect(fetchStaff("user-1")).rejects.toThrow(
      "スタッフが見つかりませんでした。",
    );
  });
});
