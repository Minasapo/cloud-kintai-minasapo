import {
  Box,
  Checkbox,
  FormControlLabel,
  FormGroup,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";

import type { PrintColorMode } from "./types";

interface OptionalSettingsPanelProps {
  colorMode: PrintColorMode;
  includeLegend: boolean;
  includeTimestamp: boolean;
  onColorModeChange: (value: PrintColorMode) => void;
  onIncludeLegendChange: (checked: boolean) => void;
  onIncludeTimestampChange: (checked: boolean) => void;
}

/**
 * 印刷設定ダイアログのオプション設定パネル
 * @description
 * 配色モードの切り替えと、凡例・出力日時の表示有無を設定する
 */
export const OptionalSettingsPanel = ({
  colorMode,
  includeLegend,
  includeTimestamp,
  onColorModeChange,
  onIncludeLegendChange,
  onIncludeTimestampChange,
}: OptionalSettingsPanelProps) => (
  <Box
    sx={{
      p: 2,
      bgcolor: "common.white",
      borderRadius: 1,
      border: "1px solid",
      borderColor: "divider",
    }}
  >
    <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>
      オプション
    </Typography>
    <Box sx={{ mb: 1.5 }}>
      <Typography
        variant="caption"
        color="text.secondary"
        sx={{ mb: 0.75, display: "block" }}
      >
        配色モード
      </Typography>
      <ToggleButtonGroup
        value={colorMode}
        exclusive
        size="small"
        onChange={(_, value: PrintColorMode | null) => {
          if (value) {
            onColorModeChange(value);
          }
        }}
        aria-label="配色モード"
      >
        <ToggleButton value="color" aria-label="カラー">
          カラー
        </ToggleButton>
        <ToggleButton value="monochrome" aria-label="モノクロ">
          モノクロ
        </ToggleButton>
      </ToggleButtonGroup>
    </Box>
    <FormGroup>
      <FormControlLabel
        control={
          <Checkbox
            checked={includeLegend}
            onChange={(e) => onIncludeLegendChange(e.target.checked)}
          />
        }
        label="凡例を含める"
      />
      <FormControlLabel
        control={
          <Checkbox
            checked={includeTimestamp}
            onChange={(e) => onIncludeTimestampChange(e.target.checked)}
          />
        }
        label="出力日時を含める"
      />
    </FormGroup>
  </Box>
);
