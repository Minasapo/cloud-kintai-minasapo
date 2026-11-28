import WORK_TYPE_OPTIONS, {
  isShiftWorkType,
} from "@entities/staff/lib/workTypeOptions";
import { CreateStaffInputs } from "@features/admin/staff/model/createStaffSchema";
import {
  ROLE_OPTIONS,
  StaffAutocompleteOption,
} from "@features/admin/staff/model/staffForm";
import { Autocomplete, Checkbox } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { AppTextField } from "@shared/ui/form";
import dayjs from "dayjs";
import { Controller, useFormContext } from "react-hook-form";

import {
  AUTOCOMPLETE_POPUP_Z_INDEX,
  DATE_PICKER_POPUP_Z_INDEX,
  LABEL_CELL_CLASS,
  VALUE_CELL_CLASS,
} from "./formLayout";

type GeneralCreateStaffTabContentProps = {
  shiftGroupOptions: StaffAutocompleteOption[];
};

export function GeneralCreateStaffTabContent({
  shiftGroupOptions,
}: GeneralCreateStaffTabContentProps) {
  const { register, control, watch, setValue } =
    useFormContext<CreateStaffInputs>();
  const isShiftSelected = isShiftWorkType(watch("workType"));

  return (
    <section className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white/95">
      <table className="w-full min-w-[860px]">
        <tbody>
          <tr>
            <td className={LABEL_CELL_CLASS}>汎用コード</td>
            <td className={VALUE_CELL_CLASS}>
              <AppTextField
                {...register("sortKey")}
                size="small"
                sx={{ width: { xs: "100%", sm: 400 } }}
                placeholder="例：1、2、3...やZZ001、ZZ002...など"
              />
            </td>
          </tr>
          <tr>
            <td className={LABEL_CELL_CLASS}>スタッフ名</td>
            <td className={VALUE_CELL_CLASS}>
              <div className="flex flex-col gap-2 sm:flex-row">
                <AppTextField
                  {...register("familyName")}
                  size="small"
                  label="姓"
                  sx={{ width: { xs: "100%", sm: 200 } }}
                />
                <AppTextField
                  {...register("givenName")}
                  size="small"
                  label="名"
                  sx={{ width: { xs: "100%", sm: 200 } }}
                />
              </div>
            </td>
          </tr>
          <tr>
            <td className={LABEL_CELL_CLASS}>メールアドレス</td>
            <td className={VALUE_CELL_CLASS}>
              <AppTextField
                {...register("mailAddress")}
                type="email"
                size="small"
                sx={{ width: { xs: "100%", sm: 400 } }}
              />
            </td>
          </tr>
          <tr>
            <td className={LABEL_CELL_CLASS}>権限</td>
            <td className={VALUE_CELL_CLASS}>
              <Controller
                name="role"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    value={
                      ROLE_OPTIONS.find(
                        (option) => String(option.value) === field.value,
                      ) ?? null
                    }
                    options={ROLE_OPTIONS}
                    getOptionLabel={(option) => option.label}
                    slotProps={{
                      popper: { sx: { zIndex: AUTOCOMPLETE_POPUP_Z_INDEX } },
                    }}
                    renderInput={(params) => (
                      <AppTextField
                        {...params}
                        size="small"
                        sx={{ width: { xs: "100%", sm: 400 } }}
                      />
                    )}
                    onChange={(_, data) => {
                      if (!data) return;
                      setValue("role", data.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      field.onChange(data.value);
                    }}
                  />
                )}
              />
            </td>
          </tr>
          <tr>
            <td className={LABEL_CELL_CLASS}>利用開始日</td>
            <td className={VALUE_CELL_CLASS}>
              <Controller
                name="usageStartDate"
                control={control}
                render={({ field }) => (
                  <DatePicker
                    value={field.value ? dayjs(field.value) : null}
                    onChange={(v) => {
                      const next = v ? v.format("YYYY-MM-DD") : null;
                      setValue("usageStartDate", next, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      field.onChange(next);
                    }}
                    format="YYYY/M/D"
                    slotProps={{
                      textField: { onBlur: field.onBlur, size: "small" },
                      popper: { sx: { zIndex: DATE_PICKER_POPUP_Z_INDEX } },
                      desktopPaper: {
                        sx: { zIndex: DATE_PICKER_POPUP_Z_INDEX },
                      },
                      mobilePaper: {
                        sx: { zIndex: DATE_PICKER_POPUP_Z_INDEX },
                      },
                    }}
                  />
                )}
              />
            </td>
          </tr>
          <tr>
            <td className={LABEL_CELL_CLASS}>勤怠管理対象</td>
            <td className={VALUE_CELL_CLASS}>
              <Controller
                name="attendanceManagementEnabled"
                control={control}
                render={({ field }) => (
                  <div className="space-y-1">
                    <Checkbox
                      checked={field.value ?? true}
                      onChange={(e) => {
                        setValue(
                          "attendanceManagementEnabled",
                          e.target.checked,
                          { shouldDirty: true, shouldValidate: true },
                        );
                        field.onChange(e.target.checked);
                      }}
                    />
                    <p className="text-xs text-slate-500">
                      オフにすると勤怠チェックでエラーとして扱われなくなります
                    </p>
                  </div>
                )}
              />
            </td>
          </tr>
          <tr>
            <td className={LABEL_CELL_CLASS}>勤務形態</td>
            <td className={VALUE_CELL_CLASS}>
              <Controller
                name="workType"
                control={control}
                render={({ field }) => (
                  <Autocomplete
                    {...field}
                    value={
                      WORK_TYPE_OPTIONS.find(
                        (option) => option.value === field.value,
                      ) ?? null
                    }
                    options={WORK_TYPE_OPTIONS}
                    getOptionLabel={(option) => option.label}
                    slotProps={{
                      popper: { sx: { zIndex: AUTOCOMPLETE_POPUP_Z_INDEX } },
                    }}
                    renderInput={(params) => (
                      <AppTextField
                        {...params}
                        size="small"
                        sx={{ width: { xs: "100%", sm: 400 } }}
                      />
                    )}
                    onChange={(_, data) => {
                      if (!data) return;
                      setValue("workType", data.value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      field.onChange(data.value);
                    }}
                  />
                )}
              />
            </td>
          </tr>
          {isShiftSelected && (
            <ShiftGroupRow shiftGroupOptions={shiftGroupOptions} />
          )}
        </tbody>
      </table>
    </section>
  );
}

function ShiftGroupRow({ shiftGroupOptions }: GeneralCreateStaffTabContentProps) {
  const { control, setValue } = useFormContext<CreateStaffInputs>();

  return (
    <tr>
      <td className={LABEL_CELL_CLASS}>シフトグループ</td>
      <td className={VALUE_CELL_CLASS}>
        {shiftGroupOptions.length === 0 ? (
          <p className="text-sm text-slate-500">
            利用可能なシフトグループがありません。管理画面の「シフト設定」で登録してください。
          </p>
        ) : (
          <Controller
            name="shiftGroup"
            control={control}
            render={({ field }) => {
              const selectedOption =
                shiftGroupOptions.find(
                  (option) => option.value === field.value,
                ) ?? null;
              return (
                <Autocomplete
                  value={selectedOption}
                  options={shiftGroupOptions}
                  slotProps={{
                    popper: { sx: { zIndex: AUTOCOMPLETE_POPUP_Z_INDEX } },
                  }}
                  onChange={(_, newValue) => {
                    setValue("shiftGroup", newValue?.value ?? null, {
                      shouldDirty: true,
                      shouldValidate: true,
                    });
                    field.onChange(newValue?.value ?? null);
                  }}
                  isOptionEqualToValue={(option, value) =>
                    option.value === value.value
                  }
                  renderInput={(params) => (
                    <AppTextField
                      {...params}
                      size="small"
                      sx={{ width: { xs: "100%", sm: 400 } }}
                      placeholder="所属させるシフトグループを選択"
                      onBlur={field.onBlur}
                    />
                  )}
                />
              );
            }}
          />
        )}
      </td>
    </tr>
  );
}
