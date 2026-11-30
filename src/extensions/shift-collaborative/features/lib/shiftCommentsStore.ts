import { CellComment, CommentsMap, Mention } from "../types/collaborative.types";

export const generateCommentId = (): string => {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return `comment_${crypto.randomUUID()}`;
  }
  return `comment_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
};

export const ensureUniqueCommentId = (
  rawId: string,
  usedIds: Set<string>,
): string => {
  const baseId = rawId.trim() || generateCommentId();
  let candidate = baseId;
  let suffix = 1;
  while (usedIds.has(candidate)) {
    candidate = `${baseId}_${suffix}`;
    suffix += 1;
  }
  usedIds.add(candidate);
  return candidate;
};

export const collectUsedCommentIds = (commentsMap: CommentsMap): Set<string> => {
  const usedIds = new Set<string>();
  commentsMap.forEach((comments) => {
    comments.forEach((comment) => {
      usedIds.add(comment.id);
      comment.replies?.forEach((reply) => {
        usedIds.add(reply.id);
      });
    });
  });
  return usedIds;
};

export const createCommentObject = (
  cellKey: string,
  userId: string,
  userName: string,
  userColor: string,
  content: string,
  mentions: Mention[],
  usedIds: Set<string>,
): CellComment => {
  const now = new Date().toISOString();
  return {
    id: ensureUniqueCommentId(generateCommentId(), usedIds),
    cellKey,
    userId,
    userName,
    userColor,
    content,
    mentions,
    createdAt: now,
    updatedAt: now,
    isEdited: false,
    replies: [],
  };
};

export const updateCommentInMap = (
  commentsMap: CommentsMap,
  commentId: string,
  content: string,
  mentions: Mention[],
): { next: CommentsMap; updatedComment: CellComment | null } => {
  for (const [cellKey, comments] of commentsMap) {
    const commentIndex = comments.findIndex((c) => c.id === commentId);
    if (commentIndex === -1) {
      continue;
    }

    const updatedComment: CellComment = {
      ...comments[commentIndex],
      content,
      mentions,
      updatedAt: new Date().toISOString(),
      isEdited: true,
    };
    const newComments = [...comments];
    newComments[commentIndex] = updatedComment;
    const next = new Map(commentsMap);
    next.set(cellKey, newComments);
    return { next, updatedComment };
  }

  return { next: commentsMap, updatedComment: null };
};

export const deleteCommentFromMap = (
  commentsMap: CommentsMap,
  commentId: string,
): { next: CommentsMap; deleted: boolean; cellKey?: string } => {
  for (const [cellKey, comments] of commentsMap) {
    const filteredComments = comments.filter((c) => c.id !== commentId);
    if (filteredComments.length === comments.length) {
      continue;
    }

    const next = new Map(commentsMap);
    if (filteredComments.length === 0) {
      next.delete(cellKey);
    } else {
      next.set(cellKey, filteredComments);
    }
    return { next, deleted: true, cellKey };
  }

  return { next: commentsMap, deleted: false };
};

export const replyToCommentInMap = (
  commentsMap: CommentsMap,
  parentCommentId: string,
  userId: string,
  userName: string,
  userColor: string,
  content: string,
  mentions: Mention[],
): { next: CommentsMap; reply: CellComment | null } => {
  for (const [cellKey, comments] of commentsMap) {
    const parentIndex = comments.findIndex((c) => c.id === parentCommentId);
    if (parentIndex === -1) {
      continue;
    }

    const parentComment = comments[parentIndex];
    const usedIds = collectUsedCommentIds(commentsMap);
    const reply = createCommentObject(
      parentComment.cellKey,
      userId,
      userName,
      userColor,
      content,
      mentions,
      usedIds,
    );
    const updatedParent: CellComment = {
      ...parentComment,
      replies: [...(parentComment.replies || []), reply],
      updatedAt: new Date().toISOString(),
    };
    const newComments = [...comments];
    newComments[parentIndex] = updatedParent;
    const next = new Map(commentsMap);
    next.set(cellKey, newComments);
    return { next, reply };
  }

  return { next: commentsMap, reply: null };
};

export const deleteCommentReplyFromMap = (
  commentsMap: CommentsMap,
  parentCommentId: string,
  replyCommentId: string,
): { next: CommentsMap; deleted: boolean; cellKey?: string } => {
  for (const [cellKey, comments] of commentsMap) {
    const parentIndex = comments.findIndex((c) => c.id === parentCommentId);
    if (parentIndex === -1) {
      continue;
    }

    const parentComment = comments[parentIndex];
    if (!parentComment.replies) {
      continue;
    }

    const filteredReplies = parentComment.replies.filter(
      (r) => r.id !== replyCommentId,
    );
    if (filteredReplies.length === parentComment.replies.length) {
      continue;
    }

    const updatedParent: CellComment = {
      ...parentComment,
      replies: filteredReplies,
      updatedAt: new Date().toISOString(),
    };
    const newComments = [...comments];
    newComments[parentIndex] = updatedParent;
    const next = new Map(commentsMap);
    next.set(cellKey, newComments);
    return { next, deleted: true, cellKey };
  }

  return { next: commentsMap, deleted: false };
};

export const parseMentions = (
  content: string,
  availableUsers: { userId: string; userName: string }[],
): Mention[] => {
  const mentions: Mention[] = [];
  const mentionRegex = /@([\w\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FFF]+)/g;
  let match;
  while ((match = mentionRegex.exec(content)) !== null) {
    const mentionedName = match[1];
    const user = availableUsers.find((u) => u.userName === mentionedName);
    if (user) {
      mentions.push({
        userId: user.userId,
        userName: user.userName,
        position: match.index,
      });
    }
  }
  return mentions;
};

export const formatCommentWithMentions = (comment: CellComment): string => {
  let result = comment.content;
  comment.mentions.forEach((mention) => {
    result = result.replace(
      `@${mention.userName}`,
      `<span class="mention" data-user-id="${mention.userId}">@${mention.userName}</span>`,
    );
  });
  return result;
};
