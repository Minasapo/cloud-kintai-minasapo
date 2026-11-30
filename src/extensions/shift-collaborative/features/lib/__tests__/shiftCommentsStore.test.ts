import {
  CellComment,
  CommentsMap,
  Mention,
} from "../../types/collaborative.types";
import {
  collectUsedCommentIds,
  createCommentObject,
  deleteCommentFromMap,
  deleteCommentReplyFromMap,
  ensureUniqueCommentId,
  formatCommentWithMentions,
  generateCommentId,
  parseMentions,
  replyToCommentInMap,
  updateCommentInMap,
} from "../shiftCommentsStore";

const buildComment = (overrides: Partial<CellComment> = {}): CellComment => ({
  id: "comment-1",
  cellKey: "staff-1#2026-02-01",
  userId: "user-1",
  userName: "山田太郎",
  userColor: "rgb(25 118 210)",
  content: "テストコメント",
  mentions: [],
  createdAt: "2026-02-01T00:00:00.000Z",
  updatedAt: "2026-02-01T00:00:00.000Z",
  isEdited: false,
  replies: [],
  ...overrides,
});

describe("shiftCommentsStore", () => {
  describe("generateCommentId", () => {
    it("comment_ プレフィックス付きの一意なIDを生成すること", () => {
      const id1 = generateCommentId();
      const id2 = generateCommentId();

      expect(id1).toMatch(/^comment_/);
      expect(id1).not.toBe(id2);
    });
  });

  describe("ensureUniqueCommentId", () => {
    it.each([
      ["未使用のIDが渡された場合、そのまま返すこと", "id-1", new Set<string>(), "id-1"],
      [
        "空文字が渡された場合、生成されたIDを返すこと",
        "",
        new Set<string>(),
        undefined,
      ],
    ])("%s", (_desc, rawId, usedIds, expected) => {
      const result = ensureUniqueCommentId(rawId, usedIds);
      if (expected) {
        expect(result).toBe(expected);
      } else {
        expect(result).toMatch(/^comment_/);
      }
    });

    it("既に使用済みのIDが渡された場合、連番サフィックスを付与すること", () => {
      const usedIds = new Set<string>(["id-1"]);
      const result = ensureUniqueCommentId("id-1", usedIds);

      expect(result).toBe("id-1_1");
      expect(usedIds.has("id-1_1")).toBe(true);
    });

    it("連番サフィックス付きのIDも使用済みの場合、次の連番を付与すること", () => {
      const usedIds = new Set<string>(["id-1", "id-1_1"]);
      const result = ensureUniqueCommentId("id-1", usedIds);

      expect(result).toBe("id-1_2");
    });
  });

  describe("collectUsedCommentIds", () => {
    it("コメントと返信のIDをすべて収集すること", () => {
      const commentsMap: CommentsMap = new Map([
        [
          "cell-1",
          [
            buildComment({
              id: "comment-1",
              replies: [buildComment({ id: "reply-1" })],
            }),
          ],
        ],
      ]);

      const usedIds = collectUsedCommentIds(commentsMap);

      expect(usedIds).toEqual(new Set(["comment-1", "reply-1"]));
    });

    it("コメントが存在しない場合、空のSetを返すこと", () => {
      const usedIds = collectUsedCommentIds(new Map());

      expect(usedIds.size).toBe(0);
    });
  });

  describe("createCommentObject", () => {
    it("入力値を反映したコメントオブジェクトを生成すること", () => {
      const usedIds = new Set<string>();
      const mentions: Mention[] = [
        { userId: "user-2", userName: "鈴木花子", position: 0 },
      ];

      const comment = createCommentObject(
        "staff-1#2026-02-01",
        "user-1",
        "山田太郎",
        "rgb(25 118 210)",
        "@鈴木花子 お願いします",
        mentions,
        usedIds,
      );

      expect(comment.cellKey).toBe("staff-1#2026-02-01");
      expect(comment.userId).toBe("user-1");
      expect(comment.mentions).toBe(mentions);
      expect(comment.isEdited).toBe(false);
      expect(comment.replies).toEqual([]);
      expect(usedIds.has(comment.id)).toBe(true);
    });
  });

  describe("updateCommentInMap", () => {
    it("対象コメントが存在する場合、内容を更新し isEdited を true にすること", () => {
      const commentsMap: CommentsMap = new Map([
        ["cell-1", [buildComment({ id: "comment-1" })]],
      ]);

      const { next, updatedComment } = updateCommentInMap(
        commentsMap,
        "comment-1",
        "更新後の内容",
        [],
      );

      expect(updatedComment?.content).toBe("更新後の内容");
      expect(updatedComment?.isEdited).toBe(true);
      expect(next.get("cell-1")?.[0].content).toBe("更新後の内容");
      expect(next).not.toBe(commentsMap);
    });

    it("対象コメントが存在しない場合、元のマップをそのまま返すこと", () => {
      const commentsMap: CommentsMap = new Map([
        ["cell-1", [buildComment({ id: "comment-1" })]],
      ]);

      const { next, updatedComment } = updateCommentInMap(
        commentsMap,
        "not-found",
        "更新後の内容",
        [],
      );

      expect(updatedComment).toBeNull();
      expect(next).toBe(commentsMap);
    });
  });

  describe("deleteCommentFromMap", () => {
    it("対象コメントが存在する場合、削除して deleted: true を返すこと", () => {
      const commentsMap: CommentsMap = new Map([
        ["cell-1", [buildComment({ id: "comment-1" })]],
      ]);

      const { next, deleted, cellKey } = deleteCommentFromMap(
        commentsMap,
        "comment-1",
      );

      expect(deleted).toBe(true);
      expect(cellKey).toBe("cell-1");
      expect(next.has("cell-1")).toBe(false);
    });

    it("削除後もセルに他のコメントが残る場合、セル自体は削除しないこと", () => {
      const commentsMap: CommentsMap = new Map([
        [
          "cell-1",
          [
            buildComment({ id: "comment-1" }),
            buildComment({ id: "comment-2" }),
          ],
        ],
      ]);

      const { next } = deleteCommentFromMap(commentsMap, "comment-1");

      expect(next.get("cell-1")).toHaveLength(1);
      expect(next.get("cell-1")?.[0].id).toBe("comment-2");
    });

    it("対象コメントが存在しない場合、deleted: false を返すこと", () => {
      const commentsMap: CommentsMap = new Map([
        ["cell-1", [buildComment({ id: "comment-1" })]],
      ]);

      const { next, deleted } = deleteCommentFromMap(commentsMap, "not-found");

      expect(deleted).toBe(false);
      expect(next).toBe(commentsMap);
    });
  });

  describe("replyToCommentInMap", () => {
    it("親コメントが存在する場合、返信を追加すること", () => {
      const commentsMap: CommentsMap = new Map([
        ["cell-1", [buildComment({ id: "parent-1" })]],
      ]);

      const { next, reply } = replyToCommentInMap(
        commentsMap,
        "parent-1",
        "user-2",
        "鈴木花子",
        "rgb(0 0 0)",
        "返信内容",
        [],
      );

      expect(reply?.content).toBe("返信内容");
      expect(reply?.cellKey).toBe("staff-1#2026-02-01");
      expect(next.get("cell-1")?.[0].replies).toHaveLength(1);
    });

    it("親コメントが存在しない場合、reply: null を返すこと", () => {
      const commentsMap: CommentsMap = new Map([
        ["cell-1", [buildComment({ id: "parent-1" })]],
      ]);

      const { next, reply } = replyToCommentInMap(
        commentsMap,
        "not-found",
        "user-2",
        "鈴木花子",
        "rgb(0 0 0)",
        "返信内容",
        [],
      );

      expect(reply).toBeNull();
      expect(next).toBe(commentsMap);
    });
  });

  describe("deleteCommentReplyFromMap", () => {
    it("対象の返信が存在する場合、削除して deleted: true を返すこと", () => {
      const commentsMap: CommentsMap = new Map([
        [
          "cell-1",
          [
            buildComment({
              id: "parent-1",
              replies: [buildComment({ id: "reply-1" })],
            }),
          ],
        ],
      ]);

      const { next, deleted, cellKey } = deleteCommentReplyFromMap(
        commentsMap,
        "parent-1",
        "reply-1",
      );

      expect(deleted).toBe(true);
      expect(cellKey).toBe("cell-1");
      expect(next.get("cell-1")?.[0].replies).toHaveLength(0);
    });

    it("親コメントに返信が存在しない場合、deleted: false を返すこと", () => {
      const commentsMap: CommentsMap = new Map([
        ["cell-1", [buildComment({ id: "parent-1", replies: [] })]],
      ]);

      const { next, deleted } = deleteCommentReplyFromMap(
        commentsMap,
        "parent-1",
        "reply-1",
      );

      expect(deleted).toBe(false);
      expect(next).toBe(commentsMap);
    });

    it("親コメントが存在しない場合、deleted: false を返すこと", () => {
      const commentsMap: CommentsMap = new Map([
        [
          "cell-1",
          [
            buildComment({
              id: "parent-1",
              replies: [buildComment({ id: "reply-1" })],
            }),
          ],
        ],
      ]);

      const { deleted } = deleteCommentReplyFromMap(
        commentsMap,
        "not-found",
        "reply-1",
      );

      expect(deleted).toBe(false);
    });
  });

  describe("parseMentions", () => {
    const availableUsers = [
      { userId: "user-1", userName: "山田太郎" },
      { userId: "user-2", userName: "鈴木花子" },
    ];

    it.each([
      ["メンション対象が存在する場合、Mentionを抽出すること", "@山田太郎 お願いします", 1],
      ["複数メンションが存在する場合、すべて抽出すること", "@山田太郎 @鈴木花子", 2],
      ["メンション対象が存在しない場合、空配列を返すこと", "@存在しないユーザー", 0],
      ["メンションが含まれない場合、空配列を返すこと", "普通のコメント", 0],
    ])("%s", (_desc, content, expectedCount) => {
      const mentions = parseMentions(content, availableUsers);

      expect(mentions).toHaveLength(expectedCount);
    });

    it("抽出したMentionにpositionとuserIdが含まれること", () => {
      const mentions = parseMentions("こんにちは@山田太郎 です", availableUsers);

      expect(mentions[0]).toEqual({
        userId: "user-1",
        userName: "山田太郎",
        position: 5,
      });
    });
  });

  describe("formatCommentWithMentions", () => {
    it("メンションが存在する場合、spanタグでラップすること", () => {
      const comment = buildComment({
        content: "@山田太郎 お願いします",
        mentions: [{ userId: "user-1", userName: "山田太郎", position: 0 }],
      });

      const result = formatCommentWithMentions(comment);

      expect(result).toBe(
        '<span class="mention" data-user-id="user-1">@山田太郎</span> お願いします',
      );
    });

    it("メンションが存在しない場合、元のcontentをそのまま返すこと", () => {
      const comment = buildComment({ content: "普通のコメント", mentions: [] });

      const result = formatCommentWithMentions(comment);

      expect(result).toBe("普通のコメント");
    });
  });
});
