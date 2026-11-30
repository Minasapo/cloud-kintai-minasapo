import { AttendanceEditContext } from "@features/attendance/edit/model/AttendanceEditProvider";
import {
  AttendanceEditInputs,
  RestInputs,
} from "@features/attendance/edit/model/common";
import { Label } from "@features/attendance/edit/ui/mobile/Label";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import IconButton from "@mui/material/IconButton";
import { AppButton } from "@shared/ui/button";
import { useContext } from "react";
import {
  FieldArrayMethodProps,
  FieldArrayWithId,
  UseFieldArrayRemove,
} from "react-hook-form";

import RestDesktopTimeInput from "../desktop/RestDesktopTimeInput";

type RestTimeInputProps = {
  restFields: FieldArrayWithId<AttendanceEditInputs, "rests", "id">[];
  restAppend: (
    value: RestInputs | RestInputs[],
    options?: FieldArrayMethodProps | undefined,
  ) => void;
  restRemove: UseFieldArrayRemove;
};

const restRowGridClassName =
  "grid w-full grid-cols-[6.5rem_minmax(0,1fr)_2.75rem]";

export function RestTimeInput({
  restFields,
  restAppend,
  restRemove,
}: RestTimeInputProps) {
  const { workDate, isOnBreak } = useContext(AttendanceEditContext);

  if (!workDate) return null;

  return (
    <>
      <Label>休憩時間</Label>
      {restFields.map((rest, index) => (
        <div
          key={index}
          className="overflow-visible rounded-lg border border-slate-200/80"
        >
          <div
            className={`${restRowGridClassName} border-b border-slate-200/80`}
          >
            <div className="bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700">
              開始時刻
            </div>
            <div className="min-w-0 space-y-2 px-3 py-2">
              <RestDesktopTimeInput
                type="start"
                rest={rest}
                index={index}
                testIdPrefix="mobile"
              />
            </div>
            <div className="flex items-center justify-center border-l border-slate-200/80 bg-slate-50/50">
              <IconButton
                type="button"
                aria-label="休憩を削除"
                onClick={() => restRemove(index)}
                size="small"
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </div>
          </div>
          <div className={restRowGridClassName}>
            <div className="bg-slate-50 px-3 py-2 text-sm font-bold text-slate-700">
              終了時刻
            </div>
            <div className="min-w-0 space-y-2 px-3 py-2">
              <RestDesktopTimeInput
                type="end"
                rest={rest}
                index={index}
                testIdPrefix="mobile"
              />
            </div>
            <div className="border-l border-slate-200/80 bg-slate-50/50" />
          </div>
        </div>
      ))}
      <AppButton
        type="button"
        disabled={isOnBreak}
        onClick={() =>
          restAppend({
            startTime: null,
            endTime: null,
          })
        }
        variant="outline"
        tone="primary"
        size="md"
        fullWidth
        className="mb-2"
        startIcon={<AddIcon />}
      >
        休憩時間を追加
      </AppButton>
    </>
  );
}
