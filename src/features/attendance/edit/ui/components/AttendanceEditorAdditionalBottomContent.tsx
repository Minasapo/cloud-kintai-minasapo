import GroupContainer from "@shared/ui/group-container/GroupContainer";
import dayjs from "dayjs";

type AttendanceEditorAdditionalBottomContentProps = {
  updatedAt?: string | null;
};

export function AttendanceEditorAdditionalBottomContent({
  updatedAt,
}: AttendanceEditorAdditionalBottomContentProps) {
  return (
    <GroupContainer hideAccent hideBorder>
      {updatedAt && (
        <div className="flex items-center">
          <div className="w-[150px] font-bold">最終更新日時</div>
          <div className="grow">
            <div className="pl-1 text-base text-slate-500">
              {dayjs(updatedAt).format("YYYY/MM/DD HH:mm:ss")}
            </div>
          </div>
        </div>
      )}
    </GroupContainer>
  );
}