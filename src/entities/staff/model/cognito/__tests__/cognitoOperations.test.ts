import { adminPost } from "@shared/api/amplify/adminQueriesClient";

import addUserToGroup from "../addUserToGroup";
import createCognitoUser from "../createCognitoUser";
import deleteCognitoUser from "../deleteCognitoUser";
import disableStaff from "../disableStaff";
import enableStaff from "../enableStaff";
import updateCognitoUser from "../updateCognitoUser";

jest.mock("@shared/api/amplify/adminQueriesClient", () => ({
  adminPost: jest.fn(),
}));

const mockAdminPost = adminPost as jest.MockedFunction<typeof adminPost>;

beforeEach(() => {
  jest.clearAllMocks();
});

describe("addUserToGroup", () => {
  it("ユーザーをグループに追加するリクエストが成功すること", async () => {
    mockAdminPost.mockResolvedValueOnce(undefined);

    await expect(
      addUserToGroup("staff@example.com", "Admin"),
    ).resolves.toBeUndefined();

    expect(mockAdminPost).toHaveBeenCalledWith("/addUserToGroup", {
      headers: {
        "Content-Type": "application/json",
      },
      body: {
        username: "staff@example.com",
        groupname: "Admin",
      },
    });
  });

  it("リクエストが失敗した場合、例外を伝播すること", async () => {
    const error = new Error("add user to group failed");
    mockAdminPost.mockRejectedValueOnce(error);

    await expect(
      addUserToGroup("staff@example.com", "Admin"),
    ).rejects.toBe(error);
  });
});

describe("createCognitoUser", () => {
  const expectedParams = {
    headers: {
      "Content-Type": "application/json",
    },
    body: {
      username: "staff@example.com",
      userAttributes: [
        { Name: "family_name", Value: "山田" },
        { Name: "given_name", Value: "太郎" },
        { Name: "email_verified", Value: "true" },
      ],
    },
  };

  it("ユーザー作成後に同じ属性でユーザーを更新すること", async () => {
    mockAdminPost
      .mockResolvedValueOnce(undefined)
      .mockResolvedValueOnce(undefined);

    await expect(
      createCognitoUser("staff@example.com", "山田", "太郎"),
    ).resolves.toBeUndefined();

    expect(mockAdminPost).toHaveBeenNthCalledWith(
      1,
      "/createUser",
      expectedParams,
    );
    expect(mockAdminPost).toHaveBeenNthCalledWith(
      2,
      "/updateUser",
      expectedParams,
    );
  });

  it("ユーザー作成が失敗した場合、更新せずに例外を伝播すること", async () => {
    const error = new Error("create user failed");
    mockAdminPost.mockRejectedValueOnce(error);

    await expect(
      createCognitoUser("staff@example.com", "山田", "太郎"),
    ).rejects.toBe(error);

    expect(mockAdminPost).toHaveBeenCalledTimes(1);
    expect(mockAdminPost).toHaveBeenCalledWith("/createUser", expectedParams);
  });

  it("ユーザー更新が失敗した場合、例外を伝播すること", async () => {
    const error = new Error("update created user failed");
    mockAdminPost
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(error);

    await expect(
      createCognitoUser("staff@example.com", "山田", "太郎"),
    ).rejects.toBe(error);

    expect(mockAdminPost).toHaveBeenNthCalledWith(
      2,
      "/updateUser",
      expectedParams,
    );
  });
});

describe.each([
  {
    operationName: "deleteCognitoUser",
    operation: deleteCognitoUser,
    path: "/deleteUser",
  },
  {
    operationName: "disableStaff",
    operation: disableStaff,
    path: "/disableUser",
  },
  {
    operationName: "enableStaff",
    operation: enableStaff,
    path: "/enableUser",
  },
])("$operationName", ({ operation, path }) => {
  it("対象ユーザーへのリクエストが成功し、レスポンスを返すこと", async () => {
    const response = { ok: true };
    mockAdminPost.mockResolvedValueOnce(response);

    await expect(operation("staff@example.com")).resolves.toBe(response);

    expect(mockAdminPost).toHaveBeenCalledWith(path, {
      headers: {
        "Content-Type": "application/json",
      },
      body: {
        username: "staff@example.com",
      },
    });
  });

  it("リクエストが失敗した場合、例外を伝播すること", async () => {
    const error = new Error(`${path} failed`);
    mockAdminPost.mockRejectedValueOnce(error);

    await expect(operation("staff@example.com")).rejects.toBe(error);
  });
});

describe("updateCognitoUser", () => {
  it.each([
    { owner: true, expectedOwnerValue: "1" },
    { owner: false, expectedOwnerValue: "0" },
  ])(
    "owner が $owner の場合、custom:owner を $expectedOwnerValue として更新すること",
    async ({ owner, expectedOwnerValue }) => {
      mockAdminPost.mockResolvedValueOnce(undefined);

      await expect(
        updateCognitoUser(
          "staff@example.com",
          "山田",
          "太郎",
          "updated@example.com",
          owner,
        ),
      ).resolves.toBeUndefined();

      expect(mockAdminPost).toHaveBeenCalledWith("/updateUser", {
        headers: {
          "Content-Type": "application/json",
        },
        body: {
          username: "staff@example.com",
          userAttributes: [
            { Name: "family_name", Value: "山田" },
            { Name: "given_name", Value: "太郎" },
            { Name: "email", Value: "updated@example.com" },
            { Name: "custom:owner", Value: expectedOwnerValue },
          ],
        },
      });
    },
  );

  it("リクエストが失敗した場合、例外を伝播すること", async () => {
    const error = new Error("update user failed");
    mockAdminPost.mockRejectedValueOnce(error);

    await expect(
      updateCognitoUser(
        "staff@example.com",
        "山田",
        "太郎",
        "updated@example.com",
        true,
      ),
    ).rejects.toBe(error);
  });
});
