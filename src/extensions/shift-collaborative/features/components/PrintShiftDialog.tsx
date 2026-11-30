import {
  Box,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
} from "@mui/material";
import { AppButton } from "@shared/ui/button";
import { Dayjs } from "dayjs";
import PropTypes from "prop-types";
import { memo } from "react";

import { usePrintShiftDialogState } from "../hooks/usePrintShiftDialogState";
import { ShiftState } from "../types/collaborative.types";
import { OptionalSettingsPanel } from "./print-shift/OptionalSettingsPanel";
import { RequiredSettingsStepper } from "./print-shift/RequiredSettingsStepper";
import type { StaffInfo } from "./print-shift/types";

interface PrintShiftDialogProps {
  open: boolean;
  onClose: () => void;
  days: Dayjs[];
  getEventsForDay: (day: Dayjs) => Array<{
    label: string;
    start: Dayjs;
    end?: Dayjs;
    color: string;
  }>;
  staffs: StaffInfo[];
  shiftDataMap: Map<
    string,
    Map<
      string,
      {
        state: ShiftState;
        isLocked: boolean;
      }
    >
  >;
  targetMonth: string;
}

/**
 * 印刷設定ダイアログコンポーネント
 * @description
 * シフト調整テーブルの印刷オプションを設定し、
 * 印刷プレビューを表示するダイアログ
 */
const PrintShiftDialogComponent = ({
  open,
  onClose,
  days,
  getEventsForDay,
  staffs,
  shiftDataMap,
  targetMonth,
}: PrintShiftDialogProps) => {
  const {
    startDate,
    endDate,
    setStartDate,
    setEndDate,
    selectedStaffIds,
    includeLegend,
    setIncludeLegend,
    includeTimestamp,
    setIncludeTimestamp,
    colorMode,
    setColorMode,
    filteredDays,
    filteredStaffs,
    handleSelectStaffs,
    handleUnselectStaffs,
    handleSelectAllStaffs,
    handleClearAllStaffs,
    handlePrint,
  } = usePrintShiftDialogState({
    days,
    getEventsForDay,
    staffs,
    shiftDataMap,
    targetMonth,
  });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      PaperProps={{
        sx: {
          width: "min(1120px, 96vw)",
          maxHeight: "90vh",
        },
      }}
    >
      <DialogTitle>シフト調整表を印刷</DialogTitle>
      <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {/* 設定セクション */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "minmax(0, 1.7fr) minmax(240px, 1fr)",
            },
            gap: 2,
            alignItems: "start",
          }}
        >
          <RequiredSettingsStepper
            startDate={startDate}
            endDate={endDate}
            filteredDaysCount={filteredDays.length}
            filteredStaffsCount={filteredStaffs.length}
            staffs={staffs}
            selectedStaffIds={selectedStaffIds}
            onStartDateChange={setStartDate}
            onEndDateChange={setEndDate}
            onSelectStaffs={handleSelectStaffs}
            onUnselectStaffs={handleUnselectStaffs}
            onSelectAllStaffs={handleSelectAllStaffs}
            onClearAllStaffs={handleClearAllStaffs}
            isPrintDisabled={
              filteredDays.length === 0 || filteredStaffs.length === 0
            }
            onPrint={handlePrint}
          />

          <OptionalSettingsPanel
            colorMode={colorMode}
            includeLegend={includeLegend}
            includeTimestamp={includeTimestamp}
            onColorModeChange={setColorMode}
            onIncludeLegendChange={setIncludeLegend}
            onIncludeTimestampChange={setIncludeTimestamp}
          />
        </Box>
      </DialogContent>
      <DialogActions>
        <AppButton variant="ghost" tone="neutral" onClick={onClose}>
          閉じる
        </AppButton>
      </DialogActions>
    </Dialog>
  );
};

PrintShiftDialogComponent.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  days: PropTypes.arrayOf(PropTypes.any).isRequired,
  getEventsForDay: PropTypes.func.isRequired,
  staffs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      familyName: PropTypes.string,
      givenName: PropTypes.string,
    }),
  ).isRequired,
  shiftDataMap: PropTypes.instanceOf(Map).isRequired,
  targetMonth: PropTypes.string.isRequired,
};

export const PrintShiftDialog = memo(PrintShiftDialogComponent);

PrintShiftDialog.displayName = "PrintShiftDialog";

(PrintShiftDialog as React.ComponentType<PrintShiftDialogProps>).propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  days: PropTypes.arrayOf(PropTypes.any).isRequired,
  getEventsForDay: PropTypes.func.isRequired,
  staffs: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      familyName: PropTypes.string,
      givenName: PropTypes.string,
    }),
  ).isRequired,
  shiftDataMap: PropTypes.instanceOf(Map).isRequired,
  targetMonth: PropTypes.string.isRequired,
};
