import { graphqlClient } from "@shared/api/amplify/graphqlClient";

import {
  executeAcquireEditLock,
  executeDeleteLock,
  executeRenewLock,
  fetchCurrentEditLocks,
} from "../lockApi";

jest.mock("@shared/api/amplify/graphqlClient", () => ({
  graphqlClient: { graphql: jest.fn() },
}));

const mockGraphql = graphqlClient.graphql as jest.Mock;

const makeLock = (overrides = {}) => ({
  __typename: "ShiftEditLock" as const,
  id: "2026-03#staff-1#01",
  targetMonth: "2026-03",
  staffId: "staff-1",
  date: "01",
  holderUserId: "other-user",
  holderUserName: "他ユーザー",
  acquiredAt: "2026-03-01T10:00:00.000Z",
  expiresAt: "2099-03-01T10:01:30.000Z",
  version: 3,
  ...overrides,
});

describe("lockApi", () => {
  beforeEach(() => jest.resetAllMocks());

  it("有効なロックだけをページングして取得する", async () => {
    const active = makeLock();
    const expired = makeLock({
      id: "expired",
      expiresAt: "2020-01-01T00:00:00.000Z",
    });
    mockGraphql
      .mockResolvedValueOnce({
        data: {
          listShiftEditLocks: {
            items: [active, null, expired],
            nextToken: "next",
          },
        },
      })
      .mockResolvedValueOnce({
        data: {
          listShiftEditLocks: {
            items: [makeLock({ id: "second" })],
            nextToken: null,
          },
        },
      });

    const result = await fetchCurrentEditLocks("2026-03");

    expect(result).toHaveLength(2);
    expect(mockGraphql).toHaveBeenCalledTimes(2);
  });

  it("precheck取得に失敗した場合は理由付きで取得失敗を返す", async () => {
    mockGraphql.mockRejectedValueOnce(new Error("network"));

    const result = await executeAcquireEditLock({
      targetMonth: "2026-03",
      staffId: "staff-1",
      date: "01",
      currentUserId: "user-1",
      currentUserName: "User One",
      upsertLock: jest.fn(),
    });

    expect(result.acquired).toBe(false);
    expect(result.reason).toContain("phase=precheck");
    expect(result.reason).toContain("network");
  });

  it("作成mutationが失敗し最新ロックが他ユーザーなら競合を返す", async () => {
    const conflict = makeLock();
    mockGraphql
      .mockResolvedValueOnce({ data: { getShiftEditLock: null } })
      .mockResolvedValueOnce({
        data: { listShiftEditLocks: { items: [], nextToken: null } },
      })
      .mockRejectedValueOnce(new Error("conditional conflict"))
      .mockResolvedValueOnce({ data: { getShiftEditLock: conflict } });

    const upsertLock = jest.fn();
    const result = await executeAcquireEditLock({
      targetMonth: "2026-03",
      staffId: "staff-1",
      date: "01",
      currentUserId: "user-1",
      currentUserName: "User One",
      upsertLock,
    });

    expect(result).toEqual({ acquired: false, conflict });
    expect(upsertLock).toHaveBeenCalledWith(conflict);
  });

  it("ロック作成に成功した場合は取得成功として保存結果を返す", async () => {
    const ownLock = makeLock({
      holderUserId: "user-1",
      holderUserName: "User One",
    });
    mockGraphql
      .mockResolvedValueOnce({ data: { getShiftEditLock: null } })
      .mockResolvedValueOnce({
        data: { listShiftEditLocks: { items: [], nextToken: null } },
      })
      .mockResolvedValueOnce({ data: { createShiftEditLock: ownLock } });

    const upsertLock = jest.fn();
    const result = await executeAcquireEditLock({
      targetMonth: "2026-03",
      staffId: "staff-1",
      date: "01",
      currentUserId: "user-1",
      currentUserName: "User One",
      upsertLock,
    });

    expect(result).toEqual({ acquired: true, lock: ownLock });
    expect(upsertLock).toHaveBeenCalledWith(ownLock);
  });

  it("renew成功時は更新ロックを反映する", async () => {
    const lock = makeLock({
      holderUserId: "user-1",
      holderUserName: "User One",
    });
    const renewed = { ...lock, version: lock.version + 1 };
    mockGraphql.mockResolvedValueOnce({
      data: { updateShiftEditLock: renewed },
    });
    const upsertLock = jest.fn();

    await executeRenewLock({
      lock,
      currentUserId: "user-1",
      currentUserName: "User One",
      upsertLock,
    });

    expect(upsertLock).toHaveBeenCalledWith(renewed);
    expect(mockGraphql).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: expect.objectContaining({
          condition: { version: { eq: lock.version } },
        }),
      }),
    );
  });

  it("delete対象がない場合はskipFetchのときだけ削除mutationを送る", async () => {
    const removeLock = jest.fn();

    await executeDeleteLock("2026-03", "staff-1", "01", null, removeLock, {
      skipFetch: true,
    });

    expect(mockGraphql).toHaveBeenCalledWith(
      expect.objectContaining({
        variables: { input: { id: "2026-03#staff-1#01" } },
      }),
    );
    expect(removeLock).toHaveBeenCalledWith("staff-1", "01");
  });

  it("targetMonthがない場合はAPIを呼ばず終了する", async () => {
    const removeLock = jest.fn();
    await executeDeleteLock(undefined, "staff-1", "01", null, removeLock);

    expect(mockGraphql).not.toHaveBeenCalled();
    expect(removeLock).not.toHaveBeenCalled();
  });

  it("所有者が異なるロックは削除せずローカル表示だけを解除する", async () => {
    mockGraphql.mockResolvedValueOnce({
      data: { getShiftEditLock: makeLock() },
    });
    const removeLock = jest.fn();

    await executeDeleteLock("2026-03", "staff-1", "01", "user-1", removeLock);

    expect(mockGraphql).toHaveBeenCalledTimes(1);
    expect(removeLock).toHaveBeenCalledWith("staff-1", "01");
  });

  it("所有者本人のロックはversion条件付きで削除する", async () => {
    const ownLock = makeLock({ holderUserId: "user-1" });
    mockGraphql
      .mockResolvedValueOnce({ data: { getShiftEditLock: ownLock } })
      .mockResolvedValueOnce({ data: { deleteShiftEditLock: ownLock } });
    const removeLock = jest.fn();

    await executeDeleteLock("2026-03", "staff-1", "01", "user-1", removeLock);

    expect(mockGraphql).toHaveBeenNthCalledWith(
      2,
      expect.objectContaining({
        variables: {
          input: { id: ownLock.id },
          condition: { version: { eq: ownLock.version } },
        },
      }),
    );
    expect(removeLock).toHaveBeenCalledWith("staff-1", "01");
  });
});
