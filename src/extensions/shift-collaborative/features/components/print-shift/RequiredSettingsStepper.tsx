import PrintIcon from "@mui/icons-material/Print";
import { Box, Typography } from "@mui/material";
import { AppButton } from "@shared/ui/button";
import { AppTextField } from "@shared/ui/form";

import { StaffSelectionSection } from "./StaffSelectionSection";
import { StepSection } from "./StepSection";
import type { StaffInfo } from "./types";

interface RequiredSettingsStepperProps {
  startDate: string;
  endDate: string;
  filteredDaysCount: number;
  filteredStaffsCount: number;
  staffs: StaffInfo[];
  selectedStaffIds: Set<string>;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
  onSelectStaffs: (staffIds: string[]) => void;
  onUnselectStaffs: (staffIds: string[]) => void;
  onSelectAllStaffs: () => void;
  onClearAllStaffs: () => void;
  isPrintDisabled: boolean;
  onPrint: () => void;
}

/**
 * 印刷設定ダイアログの必須設定ステップ
 * @description
 * 期間選択・出力スタッフ選択・印刷実行の各ステップを順に表示する
 */
export const RequiredSettingsStepper = ({
  startDate,
  endDate,
  filteredDaysCount,
  filteredStaffsCount: _filteredStaffsCount,
  staffs,
  selectedStaffIds,
  onStartDateChange,
  onEndDateChange,
  onSelectStaffs,
  onUnselectStaffs,
  onSelectAllStaffs,
  onClearAllStaffs,
  isPrintDisabled,
  onPrint,
}: RequiredSettingsStepperProps) => {
  const inputWhiteSx = {
    "& .MuiInputBase-root": {
      bgcolor: "common.white",
    },
  };

  return (
    <Box>
      <StepSection step={1} title="期間を選択">
        <Box
          sx={{
            display: "flex",
            gap: 2,
            alignItems: "flex-end",
            flexWrap: "wrap",
          }}
        >
          <AppTextField
            label="開始日"
            type="date"
            value={startDate}
            onChange={(e) => onStartDateChange(e.target.value)}
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={inputWhiteSx}
          />
          <AppTextField
            label="終了日"
            type="date"
            value={endDate}
            onChange={(e) => onEndDateChange(e.target.value)}
            size="small"
            InputLabelProps={{ shrink: true }}
            sx={inputWhiteSx}
          />
          <Typography variant="caption" color="text.secondary">
            (選択: {filteredDaysCount}日)
          </Typography>
        </Box>
      </StepSection>

      <StepSection step={2} title="出力スタッフを選択">
        <StaffSelectionSection
          staffs={staffs}
          selectedStaffIds={selectedStaffIds}
          onSelectStaffs={onSelectStaffs}
          onUnselectStaffs={onUnselectStaffs}
          onSelectAll={onSelectAllStaffs}
          onClearAll={onClearAllStaffs}
        />
      </StepSection>

      <StepSection step={3} title="印刷する">
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          <Box>
            <AppButton
              onClick={onPrint}
              variant="solid"
              startIcon={<PrintIcon />}
              disabled={isPrintDisabled}
            >
              印刷する
            </AppButton>
          </Box>
        </Box>
      </StepSection>

      <StepSection step={4} title="完了" isLast>
        <Typography variant="caption" color="text.secondary">
          印刷プレビューが別ウィンドウで表示されます
        </Typography>
      </StepSection>
    </Box>
  );
};
