import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import { ChangeRequestDiffTable } from "@features/attendance/edit/ui/ChangeRequestDialog/ChangeRequestDiffTable";
import { Stack, Typography } from "@mui/material";
import { Attendance, AttendanceChangeRequest } from "@shared/api/graphql/types";
import { AppButton } from "@shared/ui/button";
import AppDialog from "@shared/ui/feedback/AppDialog";
import { AppTextField } from "@shared/ui/form";
import dayjs from "dayjs";
import { useMemo } from "react";

export type ChangeRequestQuickViewDialogProps = {
  open: boolean;
  attendance: Attendance | null;
  changeRequest: AttendanceChangeRequest | null;
  canOpenPrevious?: boolean;
  canOpenNext?: boolean;
  onOpenPrevious?: () => void;
  onOpenNext?: () => void;
  onApprove?: () => void;
  onReject?: () => void;
  onClose: () => void;
};

export default function ChangeRequestQuickViewDialog({
  open,
  attendance,
  changeRequest,
  canOpenPrevious = false,
  canOpenNext = false,
  onOpenPrevious,
  onOpenNext,
  onApprove,
  onReject,
  onClose,
}: ChangeRequestQuickViewDialogProps) {
  const workDate = attendance?.workDate ?? null;
  const workDateLabel = useMemo(() => {
    if (!workDate) return "";
    const date = dayjs(workDate);
    if (!date.isValid()) return "";
    return date.format(AttendanceDate.DisplayFormat);
  }, [workDate]);

  if (!attendance || !changeRequest) {
    return (
      <AppDialog
        open={open}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        title="変更リクエスト"
        actions={
          <>
            <AppButton
              variant="ghost"
              tone="neutral"
              onClick={onOpenPrevious}
              disabled={!canOpenPrevious}
            >
              前へ
            </AppButton>
            <AppButton
              variant="ghost"
              tone="neutral"
              onClick={onOpenNext}
              disabled={!canOpenNext}
            >
              次へ
            </AppButton>
            <AppButton variant="ghost" tone="neutral" onClick={onClose}>
              閉じる
            </AppButton>
          </>
        }
      >
        <Typography variant="body1">
          未承認の変更リクエストはありません。
        </Typography>
      </AppDialog>
    );
  }

  return (
    <AppDialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      title={`変更リクエスト(勤務日: ${workDateLabel || "-"})`}
      actions={
        <>
          <AppButton
            variant="ghost"
            tone="neutral"
            onClick={onOpenPrevious}
            disabled={!canOpenPrevious}
          >
            前へ
          </AppButton>
          <AppButton
            variant="ghost"
            tone="neutral"
            onClick={onOpenNext}
            disabled={!canOpenNext}
          >
            次へ
          </AppButton>
          <AppButton variant="ghost" tone="neutral" onClick={onClose}>
            閉じる
          </AppButton>
          <AppButton variant="solid" tone="danger" onClick={onReject}>
            却下
          </AppButton>
          <AppButton variant="solid" onClick={onApprove}>
            承認
          </AppButton>
        </>
      }
    >
      <Stack spacing={2}>
        <Typography variant="body2" sx={{ lineHeight: 1.8 }}>
          編集画面を開かなくても、スタッフから申請された内容を確認できます。
        </Typography>
        <ChangeRequestDiffTable
          attendance={attendance}
          changeRequest={changeRequest}
        />
        <Stack direction="column" spacing={1}>
          <Typography variant="body1">【スタッフからのコメント】</Typography>
          <AppTextField
            fullWidth
            multiline
            disabled
            minRows={3}
            value={changeRequest.staffComment || "コメントはありません"}
          />
        </Stack>
      </Stack>
    </AppDialog>
  );
}
