import { pushNotification } from "@shared/lib/store/notificationSlice";
import dayjs, { Dayjs } from "dayjs";
import isSameOrAfter from "dayjs/plugin/isSameOrAfter";
import isSameOrBefore from "dayjs/plugin/isSameOrBefore";
import { useCallback, useMemo, useState } from "react";

import type {
  PrintColorMode,
  StaffInfo,
} from "../components/print-shift/types";
import { buildPrintHtml } from "../lib/printShiftHtml";
import { ShiftState } from "../types/collaborative.types";

dayjs.extend(isSameOrAfter);
dayjs.extend(isSameOrBefore);

interface UsePrintShiftDialogStateParams {
  days: Dayjs[];
  getEventsForDay: (day: Dayjs) => Array<{
    label: string;
    start: Dayjs;
    end?: Dayjs;
    color: string;
  }>;
  staffs: StaffInfo[];
  shiftDataMap: Map<
    string,
    Map<
      string,
      {
        state: ShiftState;
        isLocked: boolean;
      }
    >
  >;
  targetMonth: string;
}

/**
 * 印刷設定ダイアログの状態管理フック
 * @description
 * 印刷対象の期間・スタッフ・オプション設定の状態と、
 * それらを操作するハンドラ、印刷実行処理をまとめて提供する
 */
export const usePrintShiftDialogState = ({
  days,
  getEventsForDay,
  staffs,
  shiftDataMap,
  targetMonth,
}: UsePrintShiftDialogStateParams) => {
  // 印刷設定状態
  const [startDate, setStartDate] = useState<string>(
    dayjs(targetMonth).format("YYYY-MM-DD"),
  );
  const [endDate, setEndDate] = useState<string>(
    dayjs(targetMonth).endOf("month").format("YYYY-MM-DD"),
  );
  const [selectedStaffIds, setSelectedStaffIds] = useState<Set<string>>(
    new Set(staffs.map((s) => s.id)),
  );
  const [includeLegend, setIncludeLegend] = useState(true);
  const [includeTimestamp, setIncludeTimestamp] = useState(true);
  const [colorMode, setColorMode] = useState<PrintColorMode>("color");

  // フィルタリングされた日付の計算
  const filteredDays = useMemo(() => {
    const start = dayjs(startDate);
    const end = dayjs(endDate);
    return days.filter(
      (day) => day.isSameOrAfter(start) && day.isSameOrBefore(end),
    );
  }, [days, startDate, endDate]);

  // フィルタリングされたスタッフの計算
  const filteredStaffs = useMemo(
    () => staffs.filter((staff) => selectedStaffIds.has(staff.id)),
    [staffs, selectedStaffIds],
  );

  // スタッフ選択（追加）
  const handleSelectStaffs = useCallback((staffIds: string[]) => {
    setSelectedStaffIds((prev) => {
      const next = new Set(prev);
      staffIds.forEach((staffId) => {
        next.add(staffId);
      });
      return next;
    });
  }, []);

  // スタッフ選択（解除）
  const handleUnselectStaffs = useCallback((staffIds: string[]) => {
    setSelectedStaffIds((prev) => {
      const next = new Set(prev);
      staffIds.forEach((staffId) => {
        next.delete(staffId);
      });
      return next;
    });
  }, []);

  // 全スタッフ選択
  const handleSelectAllStaffs = useCallback(() => {
    setSelectedStaffIds(new Set(staffs.map((s) => s.id)));
  }, [staffs]);

  const handleClearAllStaffs = useCallback(() => {
    setSelectedStaffIds(new Set());
  }, []);

  // 印刷実行
  const handlePrint = useCallback(() => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      pushNotification({
        tone: "warning",
        message:
          "ポップアップが許可されていません。ブラウザ設定を確認してください。",
      });
      return;
    }

    printWindow.document.write(
      buildPrintHtml({
        filteredDays,
        filteredStaffs,
        shiftDataMap,
        getEventsForDay,
        targetMonth,
        includeLegend,
        includeTimestamp,
        colorMode,
      }),
    );
    printWindow.document.close();

    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };
  }, [
    shiftDataMap,
    filteredDays,
    filteredStaffs,
    getEventsForDay,
    targetMonth,
    includeLegend,
    includeTimestamp,
    colorMode,
  ]);

  return {
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    selectedStaffIds,
    includeLegend,
    setIncludeLegend,
    includeTimestamp,
    setIncludeTimestamp,
    colorMode,
    setColorMode,
    filteredDays,
    filteredStaffs,
    handleSelectStaffs,
    handleUnselectStaffs,
    handleSelectAllStaffs,
    handleClearAllStaffs,
    handlePrint,
  };
};
