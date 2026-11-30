import KeyboardArrowLeftIcon from "@mui/icons-material/KeyboardArrowLeft";
import KeyboardArrowRightIcon from "@mui/icons-material/KeyboardArrowRight";
import KeyboardDoubleArrowLeftIcon from "@mui/icons-material/KeyboardDoubleArrowLeft";
import KeyboardDoubleArrowRightIcon from "@mui/icons-material/KeyboardDoubleArrowRight";
import {
  Box,
  Checkbox,
  FormControlLabel,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { AppButton } from "@shared/ui/button";
import { useCallback, useState } from "react";

import type { StaffInfo } from "./types";

interface StaffSelectionSectionProps {
  staffs: StaffInfo[];
  selectedStaffIds: Set<string>;
  onSelectStaffs: (staffIds: string[]) => void;
  onUnselectStaffs: (staffIds: string[]) => void;
  onSelectAll: () => void;
  onClearAll: () => void;
}

/**
 * 出力対象スタッフの選択セクション
 * @description
 * 未選択・選択済みの2リストと、追加/戻す/一括操作ボタンを表示する
 */
export const StaffSelectionSection = ({
  staffs,
  selectedStaffIds,
  onSelectStaffs,
  onUnselectStaffs,
  onSelectAll,
  onClearAll,
}: StaffSelectionSectionProps) => {
  const [checkedStaffIds, setCheckedStaffIds] = useState<Set<string>>(
    new Set(),
  );
  const selectedCount = selectedStaffIds.size;
  const totalCount = staffs.length;
  const isAllSelected = totalCount > 0 && selectedCount === totalCount;
  const availableStaffs = staffs.filter(
    (staff) => !selectedStaffIds.has(staff.id),
  );
  const selectedStaffs = staffs.filter((staff) =>
    selectedStaffIds.has(staff.id),
  );

  const handleCheckToggle = useCallback((staffId: string) => {
    setCheckedStaffIds((prev) => {
      const next = new Set(prev);
      if (next.has(staffId)) {
        next.delete(staffId);
      } else {
        next.add(staffId);
      }
      return next;
    });
  }, []);

  const checkedAvailableIds = availableStaffs
    .filter((staff) => checkedStaffIds.has(staff.id))
    .map((staff) => staff.id);
  const checkedSelectedIds = selectedStaffs
    .filter((staff) => checkedStaffIds.has(staff.id))
    .map((staff) => staff.id);

  const clearChecked = useCallback((staffIds: string[]) => {
    setCheckedStaffIds((prev) => {
      const next = new Set(prev);
      staffIds.forEach((id) => {
        next.delete(id);
      });
      return next;
    });
  }, []);

  const renderStaffList = (
    title: string,
    list: StaffInfo[],
    emptyText: string,
  ) => {
    const visibleRows = Math.min(Math.max(list.length, 3), 8);
    const estimatedRowHeight = 38;
    const listViewportHeight = visibleRows * estimatedRowHeight;

    return (
      <Paper
        variant="outlined"
        sx={{
          p: 1,
          minHeight: { xs: 220, md: 252 },
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Typography variant="caption" color="text.secondary" sx={{ mb: 0.75 }}>
          {title} ({list.length})
        </Typography>

        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.5,
            minHeight: { xs: 144, md: 168 },
            maxHeight: {
              xs: Math.min(listViewportHeight, 260),
              md: Math.min(listViewportHeight + 24, 360),
            },
            overflowY: "auto",
            pr: 0.5,
          }}
        >
          {list.length === 0 && (
            <Typography variant="caption" color="text.disabled" sx={{ py: 1 }}>
              {emptyText}
            </Typography>
          )}

          {list.map((staff) => {
            const displayName =
              [staff.familyName, staff.givenName].filter(Boolean).join(" ") ||
              staff.id;

            return (
              <FormControlLabel
                key={staff.id}
                sx={{
                  mx: 0,
                  borderRadius: 1,
                  px: 0.5,
                  py: 0.25,
                  bgcolor: checkedStaffIds.has(staff.id)
                    ? "action.selected"
                    : "transparent",
                }}
                control={
                  <Checkbox
                    checked={checkedStaffIds.has(staff.id)}
                    onChange={() => handleCheckToggle(staff.id)}
                    size="small"
                  />
                }
                label={
                  <Typography
                    variant="body2"
                    sx={{
                      lineHeight: 1.4,
                      whiteSpace: "normal",
                      overflowWrap: "anywhere",
                    }}
                    title={displayName}
                  >
                    {displayName}
                  </Typography>
                }
              />
            );
          })}
        </Box>
      </Paper>
    );
  };

  const transferActionButtonSx = {
    justifyContent: "space-between",
    minHeight: 36,
    px: 1.25,
  } as const;

  return (
    <Box>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: {
            xs: "1fr",
            md: "minmax(0, 1fr) auto minmax(0, 1fr)",
          },
          gap: 1,
          mt: 1,
          alignItems: "stretch",
        }}
      >
        {renderStaffList(
          "選択済み",
          selectedStaffs,
          "選択済みスタッフはありません",
        )}

        <Stack
          direction="column"
          spacing={1}
          justifyContent="center"
          sx={{ px: 0.5, py: { xs: 0, md: 1 }, width: { xs: "100%", md: 176 } }}
        >
          <AppButton
            variant="solid"
            size="sm"
            fullWidth
            sx={transferActionButtonSx}
            startIcon={<KeyboardArrowLeftIcon />}
            onClick={() => {
              onSelectStaffs(checkedAvailableIds);
              clearChecked(checkedAvailableIds);
            }}
            disabled={checkedAvailableIds.length === 0}
          >
            追加
          </AppButton>
          <AppButton
            variant="solid"
            size="sm"
            fullWidth
            sx={transferActionButtonSx}
            endIcon={<KeyboardArrowRightIcon />}
            onClick={() => {
              onUnselectStaffs(checkedSelectedIds);
              clearChecked(checkedSelectedIds);
            }}
            disabled={checkedSelectedIds.length === 0}
          >
            戻す
          </AppButton>
          <AppButton
            variant="ghost"
            size="sm"
            fullWidth
            sx={transferActionButtonSx}
            startIcon={<KeyboardDoubleArrowLeftIcon />}
            onClick={onSelectAll}
            disabled={isAllSelected}
          >
            すべて追加
          </AppButton>
          <AppButton
            variant="ghost"
            size="sm"
            fullWidth
            sx={transferActionButtonSx}
            endIcon={<KeyboardDoubleArrowRightIcon />}
            onClick={onClearAll}
            disabled={selectedCount === 0}
          >
            すべて戻す
          </AppButton>
        </Stack>

        {renderStaffList(
          "未選択",
          availableStaffs,
          "未選択スタッフはありません",
        )}
      </Box>
    </Box>
  );
};
