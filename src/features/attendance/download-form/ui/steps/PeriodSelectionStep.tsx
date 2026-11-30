import { designTokenVar } from "@shared/designSystem";
import { AppRadio, AppSelect, AppTextField } from "@shared/ui/form";
import dayjs from "dayjs";
import { Link as RouterLink } from "react-router-dom";

import type { PeriodSelectionState } from "../types";
import { formatInputDate } from "../useDownloadFormState";

export type PeriodSelectionStepProps = {
  periodSelection: PeriodSelectionState;
};

const INPUT_SURFACE = designTokenVar(
  "color.brand.primary.contrastText",
  "rgb(255 255 255)",
);

export function PeriodSelectionStep({
  periodSelection: {
    closeDates,
    closeMonthSelectLabelId,
    selectedCloseDate,
    selectedPeriodMode,
    setSelectedPeriodMode,
    startDate,
    endDate,
    setStartDate,
    setEndDate,
  },
}: PeriodSelectionStepProps) {
  const isCustomRangeSelected = selectedPeriodMode === "customRange";
  const isCloseMonthSelected = selectedPeriodMode === "closeMonth";

  return (
    <div
      className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-5"
      role="radiogroup"
      aria-label="期間の指定方法"
    >
      <div
        className={`group relative overflow-hidden rounded-2xl border p-4 shadow-sm transition-all duration-300 ${
          isCustomRangeSelected
            ? "border-emerald-300/90 bg-emerald-50/70 shadow-emerald-100"
            : "border-slate-300/90 bg-slate-100/85 hover:border-slate-300 hover:shadow-sm"
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br transition-opacity duration-300 ${
            isCustomRangeSelected
              ? "from-emerald-100/70 via-transparent to-teal-100/40 opacity-100"
              : "from-slate-100/0 via-transparent to-slate-200/20 opacity-70 group-hover:opacity-100"
          }`}
        />
        <label className="relative z-10 flex cursor-pointer items-start justify-between gap-3 rounded-xl px-1 py-1 text-left">
          <div className="flex items-start gap-3">
            <AppRadio
              name="attendance-download-period-mode"
              checked={isCustomRangeSelected}
              onChange={() => setSelectedPeriodMode("customRange")}
              value="customRange"
              sx={{ mt: -0.5 }}
            />
            <div>
              <span
                className={`whitespace-nowrap text-sm font-semibold ${
                  isCustomRangeSelected ? "text-slate-800" : "text-slate-600"
                }`}
              >
                指定した期間から
              </span>
              <p
                className={`mt-1 text-xs leading-5 ${
                  isCustomRangeSelected ? "text-slate-500" : "text-slate-400"
                }`}
              >
                開始日と終了日を自由に指定して出力できます
              </p>
            </div>
          </div>
          {isCustomRangeSelected && (
            <span className="rounded-full bg-emerald-600/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              選択中
            </span>
          )}
        </label>
        <div className="relative z-10 mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div
            className={`flex-1 transition-opacity ${
              isCustomRangeSelected ? "opacity-100" : "opacity-40"
            }`}
          >
            <AppTextField
              type="date"
              value={startDate}
              onChange={(event) => {
                setSelectedPeriodMode("customRange");
                setStartDate(event.target.value);
              }}
              disabled={!isCustomRangeSelected}
              size="small"
              fullWidth
              inputProps={{ "aria-label": "開始日" }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: INPUT_SURFACE,
                },
              }}
            />
          </div>
          <div className="hidden h-11 items-center text-slate-400 sm:flex">
            〜
          </div>
          <div
            className={`flex-1 transition-opacity ${
              isCustomRangeSelected ? "opacity-100" : "opacity-40"
            }`}
          >
            <AppTextField
              type="date"
              value={endDate}
              onChange={(event) => {
                setSelectedPeriodMode("customRange");
                setEndDate(event.target.value);
              }}
              disabled={!isCustomRangeSelected}
              size="small"
              fullWidth
              inputProps={{ "aria-label": "終了日" }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  backgroundColor: INPUT_SURFACE,
                },
              }}
            />
          </div>
        </div>
      </div>

      <div
        className={`group relative overflow-hidden rounded-2xl border p-4 shadow-sm transition-all duration-300 ${
          isCloseMonthSelected
            ? "border-emerald-300/90 bg-emerald-50/70 shadow-emerald-100"
            : "border-slate-300/90 bg-slate-100/85 hover:border-slate-300 hover:shadow-sm"
        }`}
      >
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br transition-opacity duration-300 ${
            isCloseMonthSelected
              ? "from-emerald-100/70 via-transparent to-teal-100/40 opacity-100"
              : "from-slate-100/0 via-transparent to-slate-200/20 opacity-70 group-hover:opacity-100"
          }`}
        />
        <label className="relative z-10 flex cursor-pointer items-start justify-between gap-3 rounded-xl px-1 py-1 text-left">
          <div className="flex items-start gap-3">
            <AppRadio
              name="attendance-download-period-mode"
              checked={isCloseMonthSelected}
              onChange={() => setSelectedPeriodMode("closeMonth")}
              value="closeMonth"
              sx={{ mt: -0.5 }}
            />
            <div>
              <span
                className={`whitespace-nowrap text-sm font-semibold ${
                  isCloseMonthSelected ? "text-slate-800" : "text-slate-600"
                }`}
              >
                集計対象月から
              </span>
              <p
                className={`mt-1 text-xs leading-5 ${
                  isCloseMonthSelected ? "text-slate-500" : "text-slate-400"
                }`}
              >
                締め日設定に基づく対象月を選んで出力します
              </p>
            </div>
          </div>
          {isCloseMonthSelected && (
            <span className="rounded-full bg-emerald-600/90 px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm">
              選択中
            </span>
          )}
        </label>
        <div
          className={`relative z-10 mt-2 flex flex-col gap-2 sm:flex-row sm:items-center ${
            isCloseMonthSelected ? "opacity-100" : "opacity-45"
          }`}
        >
          <AppSelect<string>
            label="対象月"
            labelId={closeMonthSelectLabelId}
            value={selectedCloseDate}
            onChange={(value) => {
              setSelectedPeriodMode("closeMonth");
              const closeDate = closeDates.find(
                (item) => item.closeDate === value,
              );
              if (!closeDate) return;
              setStartDate(formatInputDate(dayjs(closeDate.startDate)));
              setEndDate(formatInputDate(dayjs(closeDate.endDate)));
            }}
            disabled={!isCloseMonthSelected}
            options={[
              { value: "", label: "対象月を選択" },
              ...closeDates
                .toSorted((a, b) => dayjs(b.closeDate).diff(dayjs(a.closeDate)))
                .map((closeDate) => ({
                  value: closeDate.closeDate,
                  label: dayjs(closeDate.closeDate).format("YYYY/MM"),
                })),
            ]}
            sx={{
              minWidth: 0,
              flex: 1,
              "& .MuiOutlinedInput-root": {
                backgroundColor: INPUT_SURFACE,
              },
            }}
          />
        </div>
        <p className="relative z-10 text-sm leading-6 text-slate-600">
          集計対象月は
          <RouterLink
            to="/admin/master/job_term"
            className="font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-4 transition hover:text-emerald-600"
          >
            設定画面
          </RouterLink>
          より編集可能です
        </p>
      </div>
    </div>
  );
}
