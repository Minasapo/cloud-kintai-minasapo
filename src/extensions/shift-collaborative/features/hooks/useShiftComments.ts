import type { ShiftRequestCommentInput } from "@shared/api/graphql/types";
import { useCallback, useRef, useState } from "react";

import {
  collectUsedCommentIds,
  createCommentObject,
  deleteCommentFromMap,
  deleteCommentReplyFromMap,
  ensureUniqueCommentId,
  formatCommentWithMentions,
  parseMentions,
  replyToCommentInMap,
  updateCommentInMap,
} from "../lib/shiftCommentsStore";
import {
  CellComment,
  CommentsMap,
  Mention,
  ShiftRequestCommentData,
  ShiftRequestData,
} from "../types/collaborative.types";

/**
 * シフトコメント管理フック
 * セルごとのコメント追加、更新、削除を管理
 */
export const useShiftComments = () => {
  const initialMap = new Map<string, CellComment[]>();
  const commentsMapRef = useRef<CommentsMap>(initialMap);
  const [commentsMap, setCommentsMap] = useState<CommentsMap>(initialMap);

  const applyUpdateRef = useRef<((next: CommentsMap) => void) | undefined>(
    (next: CommentsMap) => {
      commentsMapRef.current = next;
      setCommentsMap(next);
    },
  );

  /**
   * コメントを追加
   */
  const addComment = useCallback(
    (
      cellKey: string,
      userId: string,
      userName: string,
      userColor: string,
      content: string,
      mentions: Mention[] = [],
    ): CellComment => {
      const usedIds = collectUsedCommentIds(commentsMapRef.current);
      const comment = createCommentObject(
        cellKey,
        userId,
        userName,
        userColor,
        content,
        mentions,
        usedIds,
      );

      const next = new Map(commentsMapRef.current);
      const existingComments = next.get(cellKey) || [];
      next.set(cellKey, [...existingComments, comment]);
      if (applyUpdateRef.current) {
        applyUpdateRef.current(next);
      }

      return comment;
    },
    [],
  );

  /**
   * コメントを更新
   */
  const updateComment = useCallback(
    (
      commentId: string,
      content: string,
      mentions: Mention[] = [],
    ): CellComment | null => {
      const { next, updatedComment } = updateCommentInMap(
        commentsMapRef.current,
        commentId,
        content,
        mentions,
      );
      if (updatedComment) {
        if (applyUpdateRef.current) {
          applyUpdateRef.current(next);
        }
      }
      return updatedComment;
    },
    [],
  );

  /**
   * コメントを削除
   */
  const deleteComment = useCallback(
    (commentId: string): { deleted: boolean; cellKey?: string } => {
      const { next, deleted, cellKey } = deleteCommentFromMap(
        commentsMapRef.current,
        commentId,
      );
      if (deleted) {
        if (applyUpdateRef.current) {
          applyUpdateRef.current(next);
        }
      }
      return { deleted, cellKey };
    },
    [],
  );

  /**
   * セルのコメント一覧を取得
   */
  const getCommentsByCell = useCallback((cellKey: string): CellComment[] => {
    return commentsMapRef.current.get(cellKey) || [];
  }, []);

  /**
   * コメントに返信を追加
   */
  const replyToComment = useCallback(
    (
      parentCommentId: string,
      userId: string,
      userName: string,
      userColor: string,
      content: string,
      mentions: Mention[] = [],
    ): CellComment | null => {
      const { next, reply } = replyToCommentInMap(
        commentsMapRef.current,
        parentCommentId,
        userId,
        userName,
        userColor,
        content,
        mentions,
      );
      if (reply) {
        if (applyUpdateRef.current) {
          applyUpdateRef.current(next);
        }
      }
      return reply;
    },
    [],
  );

  /**
   * コメントの返信を削除
   */
  const deleteCommentReply = useCallback(
    (
      parentCommentId: string,
      replyCommentId: string,
    ): { deleted: boolean; cellKey?: string } => {
      const { next, deleted, cellKey } = deleteCommentReplyFromMap(
        commentsMapRef.current,
        parentCommentId,
        replyCommentId,
      );
      if (deleted) {
        if (applyUpdateRef.current) {
          applyUpdateRef.current(next);
        }
      }
      return { deleted, cellKey };
    },
    [],
  );

  /**
   * 全コメント取得
   */
  const getAllComments = useCallback((): CommentsMap => {
    return new Map(commentsMapRef.current);
  }, []);

  /**
   * コメント数を取得（返信を含む）
   */
  const getCommentCount = useCallback((cellKey: string): number => {
    const comments = commentsMapRef.current.get(cellKey) || [];
    return comments.reduce((count, comment) => {
      return count + 1 + (comment.replies?.length || 0);
    }, 0);
  }, []);

  const commentDataToCellComment = useCallback(
    (c: ShiftRequestCommentData, usedIds: Set<string>): CellComment => ({
      id: ensureUniqueCommentId(c.id, usedIds),
      cellKey: c.cellKey,
      userId: c.staffId,
      userName: c.authorName ?? "",
      userColor: "rgb(25 118 210)",
      content: c.body,
      mentions: [],
      createdAt: c.createdAt,
      updatedAt: c.createdAt,
      isEdited: false,
      replies: [],
    }),
    [],
  );

  const loadCommentsFromShiftRequests = useCallback(
    (shiftRequests: ShiftRequestData[]) => {
      const next = new Map<string, CellComment[]>();
      const usedIds = new Set<string>();
      shiftRequests.forEach((sr) => {
        sr.comments?.forEach((c) => {
          const cellComment = commentDataToCellComment(c, usedIds);
          const existing = next.get(c.cellKey) || [];
          next.set(c.cellKey, [...existing, cellComment]);
        });
      });
      if (applyUpdateRef.current) {
        applyUpdateRef.current(next);
      }
    },
    [commentDataToCellComment],
  );

  const mergeRemoteComments = useCallback(
    (staffId: string, remoteComments: ShiftRequestCommentData[]) => {
      const next = new Map(commentsMapRef.current);

      // staffId に属する既存コメントを削除
      for (const key of next.keys()) {
        if (key.startsWith(`${staffId}#`)) {
          next.delete(key);
        }
      }

      const usedIds = collectUsedCommentIds(next);
      // リモートのコメントで上書き
      remoteComments.forEach((c) => {
        const cellComment = commentDataToCellComment(c, usedIds);
        const existing = next.get(c.cellKey) || [];
        next.set(c.cellKey, [...existing, cellComment]);
      });
      if (applyUpdateRef.current) {
        applyUpdateRef.current(next);
      }
    },
    [commentDataToCellComment],
  );

  const getCommentsInputForStaff = useCallback(
    (staffId: string): ShiftRequestCommentInput[] => {
      const result: ShiftRequestCommentInput[] = [];
      for (const [cellKey, cellComments] of commentsMapRef.current) {
        if (cellKey.startsWith(`${staffId}#`)) {
          cellComments.forEach((c) => {
            result.push({
              id: c.id,
              cellKey: c.cellKey,
              staffId: c.userId,
              authorName: c.userName,
              body: c.content,
              createdAt: c.createdAt,
            });
          });
        }
      }
      return result;
    },
    [],
  );

  return {
    commentsMap,
    addComment,
    updateComment,
    deleteComment,
    getCommentsByCell,
    replyToComment,
    deleteCommentReply,
    getAllComments,
    getCommentCount,
    parseMentions,
    formatCommentWithMentions,
    loadCommentsFromShiftRequests,
    mergeRemoteComments,
    getCommentsInputForStaff,
  };
};

export type UseShiftComments = ReturnType<typeof useShiftComments>;
