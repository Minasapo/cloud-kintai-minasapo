import { useAttendanceEditUi } from "@features/attendance/edit/model/AttendanceEditProvider";
import TimeInputField from "@features/attendance/edit/ui/shared/TimeInputField";
import {
  formatISOToTimeOrEmpty,
  isCompleteTime,
  normalizeTimeDraft,
  parseTimeToISOOrNull,
} from "@shared/lib/time";
import { type Dayjs } from "dayjs";
import { useState } from "react";
import { Controller } from "react-hook-form";

import {
  AttendanceControl,
  AttendanceFieldValue,
  AttendanceSetValue,
  AttendanceTimeFieldName,
} from "../../../model/types";

interface TimeInputBaseProps<TFieldName extends AttendanceTimeFieldName> {
  name: TFieldName;
  control: AttendanceControl;
  setValue: AttendanceSetValue;
  workDate: Dayjs;
  disabled?: boolean;
  highlight?: boolean;
  dataTestId?: string;
}

export default function TimeInputBase<
  TFieldName extends AttendanceTimeFieldName,
>({
  name,
  control,
  setValue,
  workDate,
  disabled = false,
  highlight = false,
  dataTestId,
}: TimeInputBaseProps<TFieldName>) {
  const { readOnly } = useAttendanceEditUi();
  const [isEditing, setIsEditing] = useState(false);
  const [inputDraft, setInputDraft] = useState("");

  if (!workDate || !control || !setValue) return null;

  return (
    <div className="flex w-full min-w-0 flex-row gap-1">
      <Controller
        key={highlight ? "highlight-on" : "highlight-off"}
        name={name}
        control={control}
        render={({ field }) => (
          <TimeInputField
            value={isEditing ? inputDraft : toTimeValue(field.value)}
            inputRef={field.ref}
            disabled={disabled}
            readOnly={!!readOnly}
            highlight={highlight}
            dataTestId={dataTestId}
            onFocus={() => {
              setIsEditing(true);
              setInputDraft(formatISOToTimeOrEmpty(field.value));
            }}
            onBlur={() => {
              field.onBlur();
              const nextDraft = normalizeTimeDraft(inputDraft);
              if (nextDraft === "") {
                field.onChange(null);
                setValue(name, null as AttendanceFieldValue<TFieldName>);
              } else if (isCompleteTime(nextDraft)) {
                const formatted = toIsoDateTime(
                  nextDraft,
                  workDate,
                ) as AttendanceFieldValue<TFieldName>;
                field.onChange(formatted);
                setValue(
                  name as AttendanceTimeFieldName,
                  formatted as AttendanceFieldValue<AttendanceTimeFieldName>,
                );
              } else {
                setInputDraft(formatISOToTimeOrEmpty(field.value));
              }
              setIsEditing(false);
            }}
            onChange={(draft) => {
              const nextDraft = normalizeTimeDraft(draft);
              setInputDraft(nextDraft);
              if (nextDraft === "") {
                field.onChange(null);
                setValue(name, null as AttendanceFieldValue<TFieldName>);
                return;
              }
              if (!isCompleteTime(nextDraft)) {
                return;
              }
              const formatted = toIsoDateTime(
                nextDraft,
                workDate,
              ) as AttendanceFieldValue<TFieldName>;
              field.onChange(formatted);
              setValue(
                name as AttendanceTimeFieldName,
                formatted as AttendanceFieldValue<AttendanceTimeFieldName>,
              );
            }}
          />
        )}
      />
    </div>
  );
}

function toTimeValue(value: string | null | undefined) {
  return formatISOToTimeOrEmpty(value);
}

function toIsoDateTime(value: string, workDate: Dayjs): string | null {
  return parseTimeToISOOrNull(value, workDate);
}
