import {
  AttendanceEditContext,
  useAttendanceEditUi,
} from "@features/attendance/edit/model/AttendanceEditProvider";
import { AttendanceEditInputs } from "@features/attendance/edit/model/common";
import TimeInputField from "@features/attendance/edit/ui/shared/TimeInputField";
import { useContext, useState } from "react";
import { Controller, FieldArrayWithId } from "react-hook-form";

import {
  isCompleteTime,
  normalizeTimeDraft,
  toIsoDateTime,
  toTimeValue,
} from "./restTimeInputUtils";

type Props = {
  type: "start" | "end";
  rest: FieldArrayWithId<AttendanceEditInputs, "rests", "id">;
  index: number;
  testIdPrefix?: string;
};

export default function RestDesktopTimeInput({
  type,
  rest,
  index,
  testIdPrefix = "desktop",
}: Props) {
  const { workDate, control, changeRequests, restUpdate } = useContext(
    AttendanceEditContext,
  );
  const { readOnly } = useAttendanceEditUi();
  const [isEditing, setIsEditing] = useState(false);
  const [inputDraft, setInputDraft] = useState("");

  if (!workDate || !control || !restUpdate) return null;

  const isStart = type === "start";
  const fieldName = isStart
    ? `rests.${index}.startTime`
    : `rests.${index}.endTime`;
  const disabled = changeRequests.length > 0;

  const applyRestUpdate = (formatted: string | null) => {
    restUpdate(
      index,
      isStart
        ? { ...rest, startTime: formatted }
        : { ...rest, endTime: formatted },
    );
  };

  return (
    <div className="flex min-w-0 flex-row gap-1">
      <Controller
        name={
          fieldName as `rests.${number}.startTime` | `rests.${number}.endTime`
        }
        control={control}
        render={({ field }) => (
          <TimeInputField
            value={
              isEditing ? inputDraft : toTimeValue(field.value as string | null)
            }
            inputRef={field.ref}
            disabled={disabled}
            readOnly={!!readOnly}
            dataTestId={`rest-${type}-time-input-${testIdPrefix}-${index}`}
            onFocus={() => {
              setIsEditing(true);
              setInputDraft(toTimeValue(field.value as string | null));
            }}
            onBlur={() => {
              field.onBlur();
              const nextDraft = normalizeTimeDraft(inputDraft);
              if (nextDraft === "") {
                field.onChange(null);
                applyRestUpdate(null);
              } else if (isCompleteTime(nextDraft)) {
                const formatted = toIsoDateTime(nextDraft, workDate);
                field.onChange(formatted);
                if (formatted) applyRestUpdate(formatted);
              } else {
                setInputDraft(toTimeValue(field.value as string | null));
              }
              setIsEditing(false);
            }}
            onChange={(draft) => {
              const nextDraft = normalizeTimeDraft(draft);
              setInputDraft(nextDraft);
              if (nextDraft === "") {
                field.onChange(null);
                applyRestUpdate(null);
                return;
              }
              if (!isCompleteTime(nextDraft)) return;
              const formatted = toIsoDateTime(nextDraft, workDate);
              field.onChange(formatted);
              if (formatted) applyRestUpdate(formatted);
            }}
          />
        )}
      />
    </div>
  );
}
