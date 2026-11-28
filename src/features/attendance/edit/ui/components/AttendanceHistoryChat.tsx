import "dayjs/locale/ja";

import { getOperationLogDisplaySummary } from "@entities/operation-log/lib/operationLogDisplay";
import { OperationLogJsonDetails } from "@entities/operation-log/ui/OperationLogJsonDetails";
import SendRoundedIcon from "@mui/icons-material/SendRounded";
import { Box, Stack, Typography } from "@mui/material";
import { type OperationLog } from "@shared/api/graphql/types";
import { AppButton } from "@shared/ui/button";
import AppDialog from "@shared/ui/feedback/AppDialog";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { useEffect, useRef, useState } from "react";

dayjs.extend(relativeTime);
dayjs.locale("ja");

const formatCommentRelativeTime = (createdAt: string | number) => {
  const created = dayjs(createdAt);
  const diffSeconds = dayjs().diff(created, "second");

  if (diffSeconds <= 0) {
    return "今";
  }

  if (diffSeconds < 60) {
    return `${diffSeconds}秒前`;
  }

  return created.fromNow();
};

type AttendanceHistoryChatProps = {
  logs: OperationLog[];
  logsLoading?: boolean;
  logsError?: string | null;
};

export function AttendanceHistoryChat({
  logs,
  logsLoading = false,
  logsError = null,
}: AttendanceHistoryChatProps) {
  const timelineContainerRef = useRef<HTMLDivElement | null>(null);
  const [selectedLog, setSelectedLog] = useState<OperationLog | null>(null);

  // ログをタイムスタンプの昇順でソート
  const timelineItems = logs
    .map((log, index) => ({
      key: `log-${log.id}-${index}`,
      createdAt: dayjs(log.timestamp ?? log.createdAt).valueOf(),
      log,
    }))
    .sort((a, b) => a.createdAt - b.createdAt);

  // 自動スクロール：新しいメッセージが追加された時
  useEffect(() => {
    const container = timelineContainerRef.current;
    if (!container) {
      return;
    }
    container.scrollTop = container.scrollHeight;
  }, [timelineItems]);

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        minHeight: 0,
      }}
    >
      {/* メッセージエリア */}
      <Box
        ref={timelineContainerRef}
        sx={{
          flex: 1,
          height: 0,
          minHeight: 0,
          overflowY: "auto",
          overscrollBehavior: "contain",
          bgcolor: "background.default",
          borderRadius: 1,
          p: 1.5,
          border: "1px solid",
          borderColor: "divider",
          mb: 1,
        }}
      >
        {logsLoading ? (
          <Stack spacing={1} sx={{ display: "flex", justifyContent: "center" }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textAlign: "center" }}
            >
              履歴を読み込み中...
            </Typography>
          </Stack>
        ) : logsError ? (
          <Stack spacing={1} sx={{ display: "flex", justifyContent: "center" }}>
            <Typography
              variant="caption"
              color="error"
              sx={{ textAlign: "center" }}
            >
              {logsError}
            </Typography>
          </Stack>
        ) : timelineItems.length === 0 ? (
          <Stack spacing={1} sx={{ display: "flex", justifyContent: "center" }}>
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ textAlign: "center" }}
            >
              履歴がありません
            </Typography>
          </Stack>
        ) : (
          <Stack spacing={1.25}>
            {timelineItems.map((item) => {
              const { log } = item;
              const systemText = `${getOperationLogDisplaySummary(log)}しました`;

              return (
                <Box
                  key={item.key}
                  sx={{ display: "flex", justifyContent: "center" }}
                >
                  <Stack spacing={0} alignItems="center">
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ textAlign: "center" }}
                    >
                      {systemText}
                    </Typography>
                    <button
                      type="button"
                      className="mt-2 cursor-pointer appearance-none border-0 bg-transparent p-0 font-[inherit] text-xs text-slate-500 underline-offset-2 hover:underline"
                      onClick={() => setSelectedLog(log)}
                    >
                      詳細を表示
                    </button>
                    <Typography
                      variant="caption"
                      color="text.disabled"
                      sx={{ textAlign: "center" }}
                    >
                      {formatCommentRelativeTime(
                        log.timestamp ?? log.createdAt,
                      )}
                    </Typography>
                  </Stack>
                </Box>
              );
            })}
          </Stack>
        )}
      </Box>

      {/* 入力フォーム（無効化） */}
      <Box
        sx={{
          display: "flex",
          gap: 1,
          pt: 1,
          borderTop: "1px solid",
          borderColor: "divider",
        }}
      >
        <input
          type="text"
          placeholder="現在ユーザーからの入力を制限しています"
          disabled
          className="flex-1 rounded px-3 py-2 text-sm border border-slate-300 bg-slate-100 text-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
          style={{
            fontFamily: "var(--ds-typography-font-family)",
          }}
        />
        <button
          type="button"
          disabled
          className="inline-flex items-center justify-center rounded px-3 py-2 border border-slate-300 bg-slate-100 text-slate-400 disabled:cursor-not-allowed disabled:opacity-60"
          aria-label="送信"
        >
          <SendRoundedIcon sx={{ fontSize: "1.25rem" }} />
        </button>
      </Box>

      <AppDialog
        open={Boolean(selectedLog)}
        onClose={() => setSelectedLog(null)}
        fullWidth
        maxWidth="md"
        title="変更履歴の詳細"
        contentDividers
        actions={
          <AppButton
            variant="ghost"
            tone="neutral"
            onClick={() => setSelectedLog(null)}
          >
            閉じる
          </AppButton>
        }
      >
        <Box sx={{ maxHeight: "65vh", overflowY: "auto" }}>
          {selectedLog && <OperationLogJsonDetails log={selectedLog} />}
        </Box>
      </AppDialog>
    </Box>
  );
}
