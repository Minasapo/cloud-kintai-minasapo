import { useAppDispatchV2 } from "@app/hooks";
import { AttendanceDate } from "@entities/attendance/lib/AttendanceDate";
import { useCalendars } from "@entities/calendar/model/useCalendars";
import {
  buildJobTermPreviews,
  type CloseDateAdjustmentDirection,
  type JobTermPreviewItem,
} from "@features/admin/jobTerm/lib/buildJobTermPreviews";
import { SettingsButton } from "@features/admin/layout/ui/SettingsPrimitives";
import { Checkbox, FormControlLabel, Radio, RadioGroup } from "@mui/material";
import { DatePicker } from "@mui/x-date-pickers";
import { CloseDate, CreateCloseDateInput } from "@shared/api/graphql/types";
import { pushNotification } from "@shared/lib/store/notificationSlice";
import { AppTextField } from "@shared/ui/form";
import { SubsectionTitle } from "@shared/ui/typography";
import dayjs from "dayjs";
import { useMemo, useState } from "react";
import {
  type Control,
  Controller,
  useForm,
  type UseFormSetValue,
} from "react-hook-form";

type BulkFormValues = {
  startMonth: dayjs.Dayjs | null;
  closingDay: number | null;
  monthCount: number | null;
  adjustDirection: CloseDateAdjustmentDirection;
  considerWeekend: boolean;
  considerHolidayCalendar: boolean;
  considerCompanyHolidayCalendar: boolean;
};
type Props = {
  existingCloseDates: CloseDate[];
  createCloseDate: (input: CreateCloseDateInput) => Promise<void>;
};
const defaultValues: BulkFormValues = {
  startMonth: dayjs().startOf("month"),
  closingDay: 31,
  monthCount: 6,
  adjustDirection: "previous",
  considerWeekend: true,
  considerHolidayCalendar: true,
  considerCompanyHolidayCalendar: true,
};
export default function JobTermBulkRegister({
  existingCloseDates,
  createCloseDate,
}: Props) {
  const dispatch = useAppDispatchV2();
  const [submitting, setSubmitting] = useState(false);
  const {
    holidayCalendars,
    companyHolidayCalendars,
    isLoading: loadingCalendars,
  } = useCalendars();
  const {
    control,
    handleSubmit,
    watch,
    formState: { isValid },
    setValue,
  } = useForm<BulkFormValues>({
    mode: "onChange",
    defaultValues,
  });
  const startMonth = watch("startMonth");
  const closingDay = watch("closingDay");
  const monthCount = watch("monthCount");
  const adjustDirection = watch("adjustDirection");
  const considerWeekend = watch("considerWeekend");
  const considerHolidayCalendar = watch("considerHolidayCalendar");
  const considerCompanyHolidayCalendar = watch(
    "considerCompanyHolidayCalendar",
  );
  const holidaySet = useMemo(() => {
    const dates = holidayCalendars.map((item) =>
      dayjs(item.holidayDate).format(AttendanceDate.DataFormat),
    );
    return new Set(dates);
  }, [holidayCalendars]);
  const companyHolidaySet = useMemo(() => {
    const dates = companyHolidayCalendars.map((item) =>
      dayjs(item.holidayDate).format(AttendanceDate.DataFormat),
    );
    return new Set(dates);
  }, [companyHolidayCalendars]);
  const previewItems = useMemo(() => {
    return buildJobTermPreviews({
      startMonth,
      closingDay,
      monthCount,
      adjustDirection,
      existingCloseDates,
      considerWeekend,
      considerHolidayCalendar,
      considerCompanyHolidayCalendar,
      holidaySet,
      companyHolidaySet,
    });
  }, [
    startMonth,
    closingDay,
    monthCount,
    existingCloseDates,
    adjustDirection,
    considerWeekend,
    considerHolidayCalendar,
    considerCompanyHolidayCalendar,
    holidaySet,
    companyHolidaySet,
  ]);
  const creatableItems = previewItems.filter((item) => !item.isDuplicate);
  const onSubmit = handleSubmit(async () => {
    if (creatableItems.length === 0) {
      dispatch(
        pushNotification({
          tone: "error",
          message: "登録可能な月がありません。すでに登録済みです。",
        }),
      );
      return;
    }
    setSubmitting(true);
    try {
      for (const item of creatableItems) {
        await createCloseDate({
          closeDate: item.closeMonth.toISOString(),
          startDate: item.startDate.toISOString(),
          endDate: item.endDate.toISOString(),
        });
      }
      dispatch(
        pushNotification({
          tone: "success",
          message: `${creatableItems.length}件の集計対象月を登録しました`,
        }),
      );
    } catch {
      dispatch(
        pushNotification({
          tone: "error",
          message: "集計対象月の登録に失敗しました",
        }),
      );
    } finally {
      setSubmitting(false);
    }
  });
  const disableSubmit = submitting || !isValid || creatableItems.length === 0;
  return (
    <div className="flex flex-col gap-5 rounded-[1.5rem] border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-1">
        <SubsectionTitle className="text-lg font-semibold text-slate-900">
          締め日指定でまとめて登録
        </SubsectionTitle>
        <p className="text-sm text-slate-600">
          締め日が存在しない月は月末を締め日として扱います。既に登録済みの月はスキップ対象として表示します。
        </p>
        <p className="text-sm text-slate-600">
          土日・休日カレンダー・会社休日カレンダーに該当する場合は、指定方向にずらして締め日を決定します。
        </p>
      </div>

      <BulkRegisterFormFields control={control} />

      <BulkRegisterAdjustmentSection
        adjustDirection={adjustDirection}
        considerWeekend={considerWeekend}
        considerHolidayCalendar={considerHolidayCalendar}
        considerCompanyHolidayCalendar={considerCompanyHolidayCalendar}
        loadingCalendars={loadingCalendars}
        setValue={setValue}
      />

      <BulkRegisterPreviewList previewItems={previewItems} />

      <div>
        <SettingsButton onClick={onSubmit} disabled={disableSubmit}>
          まとめて登録
        </SettingsButton>
      </div>
    </div>
  );
}

type FormFieldsProps = { control: Control<BulkFormValues> };
function BulkRegisterFormFields({ control }: FormFieldsProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Controller
        name="startMonth"
        control={control}
        rules={{ required: true }}
        render={({ field, fieldState }) => (
          <DatePicker
            label="開始月"
            views={["year", "month"]}
            openTo="month"
            format="YYYY/MM"
            value={field.value}
            onChange={(value) =>
              field.onChange(value?.startOf("month") ?? null)
            }
            slotProps={{
              textField: {
                size: "small",
                error: Boolean(fieldState.error),
                helperText: fieldState.error ? "必須項目です" : undefined,
              },
            }}
          />
        )}
      />
      <Controller
        name="closingDay"
        control={control}
        rules={{ required: true, min: 1, max: 31 }}
        render={({ field, fieldState }) => (
          <AppTextField
            label="締め日"
            type="number"
            size="small"
            fullWidth
            inputProps={{ min: 1, max: 31 }}
            value={field.value ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              field.onChange(value === "" ? null : Number(value));
            }}
            error={Boolean(fieldState.error)}
            helperText={
              fieldState.error ? "1〜31で入力してください" : undefined
            }
          />
        )}
      />
      <Controller
        name="monthCount"
        control={control}
        rules={{ required: true, min: 1, max: 12 }}
        render={({ field, fieldState }) => (
          <AppTextField
            label="登録月数"
            type="number"
            size="small"
            fullWidth
            inputProps={{ min: 1, max: 12 }}
            value={field.value ?? ""}
            onChange={(event) => {
              const value = event.target.value;
              field.onChange(value === "" ? null : Number(value));
            }}
            error={Boolean(fieldState.error)}
            helperText={
              fieldState.error ? "1〜12で入力してください" : undefined
            }
          />
        )}
      />
    </div>
  );
}

type AdjustmentSectionProps = {
  adjustDirection: CloseDateAdjustmentDirection;
  considerWeekend: boolean;
  considerHolidayCalendar: boolean;
  considerCompanyHolidayCalendar: boolean;
  loadingCalendars: boolean;
  setValue: UseFormSetValue<BulkFormValues>;
};
function BulkRegisterAdjustmentSection({
  adjustDirection,
  considerWeekend,
  considerHolidayCalendar,
  considerCompanyHolidayCalendar,
  loadingCalendars,
  setValue,
}: AdjustmentSectionProps) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-slate-800">非稼働日の調整</p>
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="flex flex-wrap gap-3">
          <RadioGroup
            name="adjust-direction"
            row
            value={adjustDirection}
            onChange={(event) =>
              setValue(
                "adjustDirection",
                event.target.value as CloseDateAdjustmentDirection,
                {
                  shouldValidate: true,
                  shouldDirty: true,
                },
              )
            }
            sx={{ gap: 1.5 }}
          >
            <FormControlLabel
              value="previous"
              control={<Radio size="small" />}
              label="前倒し（直近の稼働日）"
            />
            <FormControlLabel
              value="next"
              control={<Radio size="small" />}
              label="後ろ倒し（次の稼働日）"
            />
          </RadioGroup>
        </div>
        <div className="flex flex-wrap gap-3">
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={considerWeekend}
                onChange={(event) =>
                  setValue("considerWeekend", event.target.checked, {
                    shouldDirty: true,
                  })
                }
              />
            }
            label="土日を考慮"
          />
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={considerHolidayCalendar}
                onChange={(event) =>
                  setValue("considerHolidayCalendar", event.target.checked, {
                    shouldDirty: true,
                  })
                }
              />
            }
            label="休日カレンダーを考慮"
          />
          <FormControlLabel
            control={
              <Checkbox
                size="small"
                checked={considerCompanyHolidayCalendar}
                onChange={(event) =>
                  setValue(
                    "considerCompanyHolidayCalendar",
                    event.target.checked,
                    {
                      shouldDirty: true,
                    },
                  )
                }
              />
            }
            label="会社休日カレンダーを考慮"
          />
        </div>
      </div>
      {loadingCalendars && (
        <p className="text-sm text-slate-500">
          休日カレンダー情報を読み込み中です…
        </p>
      )}
    </div>
  );
}

type PreviewListProps = { previewItems: JobTermPreviewItem[] };
function BulkRegisterPreviewList({ previewItems }: PreviewListProps) {
  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-slate-800">
        登録内容プレビュー
      </p>
      {previewItems.length === 0 ? (
        <p className="text-sm text-slate-500">
          条件を入力するとプレビューが表示されます。
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {previewItems.map((item) => (
            <div
              key={item.closeMonth.format("YYYY-MM")}
              className={[
                "rounded-2xl border px-4 py-3",
                item.isDuplicate
                  ? "border-sky-200 bg-sky-50"
                  : "border-emerald-200 bg-emerald-50",
              ].join(" ")}
            >
              <div className="flex flex-col gap-1 text-sm text-slate-700 md:flex-row md:items-start md:gap-4">
                <div className="min-w-[120px] font-semibold text-slate-900">
                  {item.closeMonth.format("YYYY年M月")}
                  {item.isDuplicate ? " (登録済み)" : ""}
                </div>
                <div>
                  {item.startDate.format(AttendanceDate.DisplayFormat)} 〜{" "}
                  {item.endDate.format(AttendanceDate.DisplayFormat)}
                  {item.baseEndDate.isSame(item.endDate, "day") ? null : (
                    <span className="ml-1 text-slate-500">
                      (元の締め日{" "}
                      {item.baseEndDate.format(AttendanceDate.DisplayFormat)} →
                      調整後)
                    </span>
                  )}
                </div>
                <div className="text-slate-500">{item.adjustmentReason}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
