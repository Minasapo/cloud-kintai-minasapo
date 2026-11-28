import { useAppDispatchV2 } from "@app/hooks";
import { useGetWorkflowQuery, workflowApi } from "@entities/workflow/api/workflowApi";
import { subscribeWorkflowCommentNotifications } from "@features/workflow/notification/model/workflowNotificationEventService";
import { graphqlClient } from "@shared/api/amplify/graphqlClient";
import { getWorkflow } from "@shared/api/graphql/documents/queries";
import { onUpdateWorkflow } from "@shared/api/graphql/documents/subscriptions";
import type { GetWorkflowQuery } from "@shared/api/graphql/types";
import { createLogger } from "@shared/lib/logger";
import { resolveErrorMessage } from "@shared/lib/notification/useErrorNotifier";
import { GraphQLResult } from "aws-amplify/api";
import { useCallback, useEffect, useMemo, useRef } from "react";

const logger = createLogger("useWorkflowLoaderWorkflow");

export type WorkflowEntity = NonNullable<GetWorkflowQuery["getWorkflow"]>;

type UseWorkflowLoaderWorkflowOptions = {
  currentStaffId?: string | null;
  onNewComment?: () => void;
};

export function useWorkflowLoaderWorkflow(
  initialWorkflow: WorkflowEntity | null,
  options?: UseWorkflowLoaderWorkflowOptions,
) {
  const dispatch = useAppDispatchV2();
  const workflowId = initialWorkflow?.id ?? null;
  const { data } = useGetWorkflowQuery(workflowId ?? "", {
    skip: !workflowId,
  });
  const workflow = useMemo(
    () => (data as WorkflowEntity | null | undefined) ?? initialWorkflow,
    [data, initialWorkflow],
  );
  const lastNotifiedCommentIdRef = useRef<string | null>(null);

  const notifyNewComment = useCallback(
    (commentId?: string | null) => {
      if (!options?.onNewComment) return;

      if (commentId && lastNotifiedCommentIdRef.current === commentId) {
        return;
      }

      if (commentId) {
        lastNotifiedCommentIdRef.current = commentId;
      }

      options.onNewComment();
    },
    [options?.onNewComment],
  );

  const setWorkflow = useCallback(
    (nextWorkflow: WorkflowEntity) => {
      if (!nextWorkflow.id) {
        return;
      }

      dispatch(
        workflowApi.util.upsertQueryData(
          "getWorkflow",
          nextWorkflow.id,
          nextWorkflow,
        ) as never,
      );
    },
    [dispatch],
  );

  // 最新のワークフロー情報を取得（コメント競合を防ぐため）
  const refetchWorkflow = useCallback(async () => {
    if (!workflow?.id) return;

    try {
      logger.info("Refetching workflow to get latest data:", {
        id: workflow.id,
      });

      const resp = (await graphqlClient.graphql({
        query: getWorkflow,
        variables: { id: workflow.id },
        authMode: "userPool",
      })) as GraphQLResult<GetWorkflowQuery>;

      if (resp.errors?.length) {
        throw new Error(resp.errors[0].message);
      }

      if (!resp.data?.getWorkflow) {
        throw new Error("Workflow not found");
      }

      const updatedWorkflow = resp.data.getWorkflow as WorkflowEntity;
      logger.info("Workflow refetch successful:", {
        id: updatedWorkflow.id,
        commentCount: updatedWorkflow.comments?.length ?? 0,
      });

      setWorkflow(updatedWorkflow);
    } catch (err) {
      const message = resolveErrorMessage(err, {
        stringifyUnknownObject: true,
      });
      logger.error("Workflow refetch failed:", message);
      throw err;
    }
  }, [workflow?.id]);

  // ワークフロー更新（コメント含む）のサブスクリプションを購読
  useEffect(() => {
    if (!workflow?.id) return;

    logger.info("Starting workflow update subscription for workflow:", {
      id: workflow.id,
    });

    const subscription = graphqlClient
      .graphql({
        query: onUpdateWorkflow,
        variables: { filter: { id: { eq: workflow.id } } },
        authMode: "userPool",
      })
      .subscribe({
        next: ({ data }) => {
          logger.info("Workflow update subscription received data:", {
            workflowId: data?.onUpdateWorkflow?.id,
            hasComments: !!data?.onUpdateWorkflow?.comments?.length,
          });

          if (!data?.onUpdateWorkflow) {
            logger.warn("No workflow data in subscription");
            return;
          }

          const updatedWorkflow = data.onUpdateWorkflow as WorkflowEntity;
          logger.info("Workflow updated via subscription:", {
            id: updatedWorkflow.id,
            commentCount: updatedWorkflow.comments?.length ?? 0,
          });

          const latestComment =
            updatedWorkflow.comments?.[updatedWorkflow.comments.length - 1];
          const isOwnComment =
            Boolean(options?.currentStaffId) &&
            latestComment?.staffId === options?.currentStaffId;
          if (!isOwnComment && latestComment?.id) {
            notifyNewComment(latestComment.id);
          }

          setWorkflow(updatedWorkflow);
        },
        error: (error) => {
          logger.error("Workflow update subscription error:", error);
        },
      });

    return () => {
      logger.info("Unsubscribing from workflow update subscription:", {
        id: workflow.id,
      });
      subscription.unsubscribe();
    };
  }, [notifyNewComment, options?.currentStaffId, workflow?.id]);

  useEffect(() => {
    if (!workflow?.id || !options?.currentStaffId || !options?.onNewComment) {
      return;
    }

    logger.info("Starting workflow notification subscription:", {
      workflowId: workflow.id,
      recipientStaffId: options.currentStaffId,
    });

    const unsubscribe = subscribeWorkflowCommentNotifications({
      workflowId: workflow.id,
      recipientStaffId: options.currentStaffId,
      onReceived: (event) => {
        notifyNewComment(event.commentId);
      },
      onError: (subscriptionError) => {
        logger.error(
          "Workflow notification subscription error:",
          subscriptionError,
        );
      },
    });

    return () => {
      logger.info("Unsubscribing from workflow notification subscription:", {
        workflowId: workflow.id,
        recipientStaffId: options.currentStaffId,
      });
      unsubscribe();
    };
  }, [
    notifyNewComment,
    options?.currentStaffId,
    options?.onNewComment,
    workflow?.id,
  ]);

  return { workflow, setWorkflow, refetchWorkflow } as const;
}
