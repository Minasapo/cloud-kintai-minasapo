import { CognitoUser } from "@entities/staff/model/useCognitoUser";
import { StaffType } from "@entities/staff/model/useStaffs/useStaffs";
import { CreateStaffInputs } from "@features/admin/staff/model/createStaffSchema";
import { ApproverSettingTableRows } from "@features/admin/staff/ui/shared/ApproverSettingTableRows";
import { FormControlLabel, Radio, RadioGroup } from "@mui/material";
import { ApproverSettingMode } from "@shared/api/graphql/types";
import { Controller, useFormContext } from "react-hook-form";

import { LABEL_CELL_CLASS, VALUE_CELL_CLASS } from "./formLayout";

type WorkflowSettingsTabContentProps = {
  cognitoUser: CognitoUser | null | undefined;
  staffs: StaffType[];
};

export function WorkflowSettingsTabContent({
  cognitoUser,
  staffs,
}: WorkflowSettingsTabContentProps) {
  const { control, watch, setValue } = useFormContext<CreateStaffInputs>();

  return (
    <section className="overflow-x-auto rounded-2xl border border-emerald-100 bg-white/95">
      <table className="w-full min-w-[860px]">
        <tbody>
          <tr>
            <td className={LABEL_CELL_CLASS}>承認者設定</td>
            <td className={VALUE_CELL_CLASS}>
              <Controller
                name="approverSetting"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    row
                    value={field.value}
                    onChange={(e) => {
                      const v = e.target.value as ApproverSettingMode;
                      setValue("approverSetting", v, {
                        shouldDirty: true,
                        shouldValidate: true,
                      });
                      field.onChange(v);
                    }}
                  >
                    <FormControlLabel
                      value={ApproverSettingMode.ADMINS}
                      control={<Radio />}
                      label="管理者全員 (デフォルト)"
                    />
                    <FormControlLabel
                      value={ApproverSettingMode.SINGLE}
                      control={<Radio />}
                      label="特定の承認者を1名に限定"
                    />
                    <FormControlLabel
                      value={ApproverSettingMode.MULTIPLE}
                      control={<Radio />}
                      label="特定の承認者を複数選択"
                    />
                  </RadioGroup>
                )}
              />
            </td>
          </tr>
          <ApproverSettingTableRows
            control={control}
            watch={watch}
            staffs={staffs}
            currentCognitoUserId={cognitoUser?.id}
            labelCellClassName={LABEL_CELL_CLASS}
            valueCellClassName={VALUE_CELL_CLASS}
          />
        </tbody>
      </table>
    </section>
  );
}
