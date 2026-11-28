import { adminGet, adminPost } from "../adminQueriesClient";

jest.unmock("../adminQueriesClient");

jest.mock("aws-amplify/api", () => ({
  get: jest.fn(),
  post: jest.fn(),
}));

jest.mock("aws-amplify/auth", () => ({
  fetchAuthSession: jest.fn(),
}));

const { get: mockGet, post: mockPost } = jest.requireMock("aws-amplify/api") as {
  get: jest.Mock;
  post: jest.Mock;
};
const { fetchAuthSession: mockFetchAuthSession } = jest.requireMock("aws-amplify/auth") as {
  fetchAuthSession: jest.Mock;
};

const createResponse = (body: unknown) => ({
  body: {
    json: jest.fn().mockResolvedValue(body),
  },
});

describe("adminQueriesClient", () => {
  beforeEach(() => {
    mockFetchAuthSession.mockResolvedValue({
      tokens: { accessToken: { toString: () => "access-token" } },
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("POST 時にアクセストークンを Authorization header として付与すること", async () => {
    mockPost.mockReturnValue({ response: Promise.resolve(createResponse({ ok: true })) });

    await expect(adminPost("/createUser", { body: { username: "staff-1" } })).resolves.toEqual({
      ok: true,
    });

    expect(mockPost).toHaveBeenCalledWith({
      apiName: "AdminQueries",
      path: "/createUser",
      options: {
        body: { username: "staff-1" },
        headers: { Authorization: "access-token" },
      },
    });
  });

  it("GET 時に既存 header を維持し query parameter を文字列へ正規化すること", async () => {
    mockGet.mockReturnValue({ response: Promise.resolve(createResponse({ Users: [] })) });

    await adminGet("/listUsers", {
      headers: { "X-Request-Id": "request-1" },
      queryStringParameters: { limit: 20, enabled: true, nextToken: undefined },
    });

    expect(mockGet).toHaveBeenCalledWith({
      apiName: "AdminQueries",
      path: "/listUsers",
      options: {
        headers: {
          "X-Request-Id": "request-1",
          Authorization: "access-token",
        },
        queryParams: { limit: "20", enabled: "true" },
      },
    });
  });

  it("アクセストークンがない場合、API を呼び出さず失敗すること", async () => {
    mockFetchAuthSession.mockResolvedValue({ tokens: undefined });

    await expect(adminGet("/listUsers")).rejects.toThrow(
      "アクセストークンの取得に失敗しました。",
    );

    expect(mockGet).not.toHaveBeenCalled();
  });

  it("JSON 以外の応答本文は undefined として返すこと", async () => {
    mockPost.mockReturnValue({
      response: Promise.resolve({ body: { json: jest.fn().mockRejectedValue(new Error("invalid json")) } }),
    });

    await expect(adminPost("/signUserOut")).resolves.toBeUndefined();
  });
});