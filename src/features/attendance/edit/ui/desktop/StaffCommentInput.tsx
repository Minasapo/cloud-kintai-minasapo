import { AppConfigContext } from "@entities/app-config/model/AppConfigContext";
import { AttendanceEditContext } from "@features/attendance/edit/model/AttendanceEditProvider";
import { AttendanceEditInputs } from "@features/attendance/edit/model/common";
import Chip from "@mui/material/Chip";
import { AppTextField } from "@shared/ui/form";
import { type Ref, useContext, useMemo } from "react";
import { UseFormRegister, UseFormSetValue } from "react-hook-form";

export default function StaffCommentInput({
  register,
  setValue,
}: {
  register: UseFormRegister<AttendanceEditInputs>;
  setValue: UseFormSetValue<AttendanceEditInputs>;
}) {
  const { getReasons } = useContext(AppConfigContext);
  const { changeRequests } = useContext(AttendanceEditContext);
  const reasons = useMemo(
    () => getReasons().filter((reason) => reason.enabled),
    [getReasons],
  );
  const registration = register?.("staffComment");
  const staffCommentInputRef =
    registration && "ref" in registration
      ? (registration.ref as Ref<HTMLInputElement | HTMLTextAreaElement>)
      : undefined;
  const staffCommentRegister =
    registration && typeof registration === "object"
      ? Object.fromEntries(
          Object.entries(registration).filter(([key]) => key !== "ref"),
        )
      : {};

  return (
    <div className="flex flex-col gap-3 md:flex-row md:items-start">
      <div className="w-full text-sm font-bold text-slate-900 md:w-[150px]">
        修正理由
      </div>
      <div className="min-w-0 flex-1">
        <AppTextField
          {...staffCommentRegister}
          inputRef={staffCommentInputRef}
          fullWidth
          multiline
          minRows={3}
          placeholder="修正理由欄：管理者へ伝えたいことを記載"
          disabled={changeRequests.length > 0}
          inputProps={{ "data-testid": "staff-comment-input-desktop" }}
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-slate-600">クイック入力：</span>
          {reasons.map((reason, index) => (
            <Chip
              key={index}
              data-testid={`staff-comment-reason-chip-${index}`}
              label={reason.reason}
              size="small"
              variant="outlined"
              color="success"
              disabled={changeRequests.length > 0}
              onClick={() =>
                setValue("staffComment", reason.reason, { shouldDirty: true })
              }
              sx={{
                borderRadius: "9999px",
                fontWeight: 500,
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
