import { CreateStaffInputs } from "@features/admin/staff/model/createStaffSchema";
import { Checkbox } from "@mui/material";
import { Controller, useFormContext } from "react-hook-form";

import { LABEL_CELL_CLASS, VALUE_CELL_CLASS } from "./formLayout";

function OwnerCheckboxRow() {
  const { control, setValue } = useFormContext<CreateStaffInputs>();

  return (
    <tr>
      <td className={LABEL_CELL_CLASS}>オーナー権限</td>
      <td className={VALUE_CELL_CLASS}>
        <Controller
          name="owner"
          control={control}
          render={({ field }) => (
            <Checkbox
              checked={Boolean(field.value)}
              onChange={(e) => {
                setValue("owner", e.target.checked, { shouldDirty: true });
                field.onChange(e.target.checked);
              }}
            />
          )}
        />
      </td>
    </tr>
  );
}

export function OwnerSettingsTabContent() {
  return (
    <section className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white/95">
      <table className="w-full min-w-[860px]">
        <tbody>
          <OwnerCheckboxRow />
        </tbody>
      </table>
    </section>
  );
}
