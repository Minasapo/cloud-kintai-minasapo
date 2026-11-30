import { CreateStaffInputs } from "@features/admin/staff/model/createStaffSchema";
import { Checkbox } from "@mui/material";
import { Controller, useFormContext } from "react-hook-form";

import { LABEL_CELL_CLASS, VALUE_CELL_CLASS } from "./formLayout";

function DeveloperCheckboxRow() {
  const { control, setValue } = useFormContext<CreateStaffInputs>();

  return (
    <tr>
      <td className={LABEL_CELL_CLASS}>開発者フラグ</td>
      <td className={VALUE_CELL_CLASS}>
        <Controller
          name="developer"
          control={control}
          render={({ field }) => (
            <Checkbox
              checked={Boolean(field.value)}
              onChange={(e) => {
                setValue("developer", e.target.checked, { shouldDirty: true });
                field.onChange(e.target.checked);
              }}
            />
          )}
        />
        <p className="text-sm text-slate-500">
          開発用の機能を表示するための設定です。
        </p>
      </td>
    </tr>
  );
}

export function DeveloperSettingsTabContent() {
  return (
    <section className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white/95">
      <table className="w-full min-w-[860px]">
        <tbody>
          <DeveloperCheckboxRow />
        </tbody>
      </table>
    </section>
  );
}
