import { AppSplitButton } from "@shared/ui/button";
import dayjs from "dayjs";
import { useEffect } from "react";

import { AttendanceGetValues, AttendanceSetValue } from "../model/types";
import { useQuickInputActions } from "../model/useQuickInputActions";
import { useQuickInputSelection } from "../model/useQuickInputSelection";

type QuickInputButtonsProps = {
  setValue: AttendanceSetValue;
  restReplace: (
    items: { startTime: string | null; endTime: string | null }[],
  ) => void;
  hourlyPaidHolidayTimeReplace: (
    items: { startTime: string | null; endTime: string | null }[],
  ) => void;
  workDate: dayjs.Dayjs | null;
  /**
   * 表示モード: all(すべて)/admin(管理者のみ)/staff(スタッフのみ)
   * 親コンポーネントから渡された値に応じて表示を切り替えます。
   */
  visibleMode?: "all" | "admin" | "staff";
  getValues?: AttendanceGetValues;
  readOnly?: boolean;
};

export default function QuickInputButtons({
  setValue,
  restReplace,
  hourlyPaidHolidayTimeReplace,
  workDate,
  visibleMode,
  getValues,
  readOnly,
}: QuickInputButtonsProps) {
  const actions = useQuickInputActions({
    setValue,
    restReplace,
    hourlyPaidHolidayTimeReplace,
    workDate,
    visibleMode,
    getValues,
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

  // どのボタンも表示されない場合はコンポーネントを非表示にする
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
