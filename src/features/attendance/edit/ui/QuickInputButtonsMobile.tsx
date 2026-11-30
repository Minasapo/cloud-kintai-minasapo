import { AttendanceEditInputs } from "@features/attendance/edit/model/common";
import { AppSplitButton } from "@shared/ui/button";
import dayjs from "dayjs";
import { useEffect } from "react";
import type { UseFormSetValue } from "react-hook-form";

import { useQuickInputActions } from "../model/useQuickInputActions";
import { useQuickInputSelection } from "../model/useQuickInputSelection";

type Props = {
  setValue: UseFormSetValue<AttendanceEditInputs>;
  restReplace: (
    items: { startTime: string | null; endTime: string | null }[],
  ) => void;
  hourlyPaidHolidayTimeReplace: (
    items: { startTime: string | null; endTime: string | null }[],
  ) => void;
  workDate: dayjs.Dayjs | null;
  visibleMode?: "all" | "admin" | "staff";
  readOnly?: boolean;
};

export default function QuickInputButtonsMobile({
  setValue,
  restReplace,
  hourlyPaidHolidayTimeReplace,
  workDate,
  visibleMode,
  readOnly,
}: Props) {
  const actions = useQuickInputActions({
    setValue,
    restReplace,
    hourlyPaidHolidayTimeReplace,
    workDate,
    visibleMode,
    readOnly,
  });
  const {
    selectedKey,
    setSelectedKey,
  } = useQuickInputSelection(actions);

  useEffect(() => {
    if (actions.length === 0) return;
    if (!actions.some((action) => action.key === selectedKey)) {
      setSelectedKey(actions[0].key);
    }
  }, [actions, selectedKey, setSelectedKey]);

  const selectedAction =
    actions.find((action) => action.key === selectedKey) ?? actions[0] ?? null;

  // ボタンが表示されない場合は null を返す
  if (actions.length === 0) return null;

  return (
    <div className="mb-1">
      <div className="flex flex-wrap items-center gap-2">
        <div className="mr-1 text-base font-bold text-slate-900">定型入力</div>
        <AppSplitButton
          options={actions.map((action) => ({
            key: action.key,
            label: action.label,
            title: action.tooltip,
          }))}
          selectedKey={selectedAction?.key ?? null}
          onSelectedKeyChange={setSelectedKey}
          onPrimaryClick={() => {
            if (!selectedAction) return;
            selectedAction.action();
          }}
          disabled={!!readOnly}
          variant="outline"
          tone="primary"
          size="sm"
        />
      </div>
    </div>
  );
}
