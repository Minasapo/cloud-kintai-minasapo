import { useAttendanceEditData } from "@features/attendance/edit/model/AttendanceEditProvider";

import MoveDateItem from "../MoveDateItem";

export function WorkDateItem() {
  const { workDate } = useAttendanceEditData();

  if (!workDate) return null;

  return (
    <div className="overflow-hidden rounded-lg border border-slate-200/80">
      <div className="px-3 py-2">
        <MoveDateItem workDate={workDate} />
      </div>
    </div>
  );
}
