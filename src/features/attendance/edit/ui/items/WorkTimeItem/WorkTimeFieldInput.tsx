import { AttendanceEditContext } from "@features/attendance/edit/model/AttendanceEditProvider";
import { useContext } from "react";

import TimeInputBase from "./TimeInputBase";

interface WorkTimeFieldInputProps {
  type: "start" | "end";
  highlight?: boolean;
  dataTestId?: string;
}

export default function WorkTimeFieldInput({
  type,
  highlight = false,
  dataTestId,
}: WorkTimeFieldInputProps) {
  const { workDate, control, setValue, changeRequests, readOnly, isOnBreak } =
    useContext(AttendanceEditContext);
  if (!workDate || !control || !setValue) return null;

  const isDisabled =
    changeRequests.length > 0 || !!readOnly || (type === "end" && !!isOnBreak);

  if (type === "start") {
    return (
      <TimeInputBase<"startTime">
        name="startTime"
        control={control}
        setValue={setValue}
        workDate={workDate}
        disabled={isDisabled}
        highlight={highlight}
        dataTestId={dataTestId}
      />
    );
  }

  return (
    <TimeInputBase<"endTime">
      name="endTime"
      control={control}
      setValue={setValue}
      workDate={workDate}
      disabled={isDisabled}
      highlight={highlight}
      dataTestId={dataTestId}
    />
  );
}
