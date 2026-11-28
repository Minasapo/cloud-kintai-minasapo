import type { DownloadActions } from "../types";
import { DownloadActionCard } from "./DownloadActionCard";

export function DownloadExecutionStep({
  onDetailDownload,
  onAggregateDownload,
  detailDownloadDisabled,
  aggregateDownloadDisabled,
}: DownloadActions) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5">
      <DownloadActionCard
        title="一括ダウンロード"
        description="選択した期間と対象者の勤怠データをまとめて出力します。"
        buttonLabel="一括ダウンロード"
        onClick={onDetailDownload}
        disabled={detailDownloadDisabled}
      />
      <DownloadActionCard
        title="集計ダウンロード"
        description="選択した期間と対象者の集計結果を出力します。"
        buttonLabel="集計ダウンロード"
        onClick={onAggregateDownload}
        disabled={aggregateDownloadDisabled}
      />
    </div>
  );
}
