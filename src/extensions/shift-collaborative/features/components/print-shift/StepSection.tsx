import { Box, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface StepSectionProps {
  step: number;
  title: string;
  children: ReactNode;
  isLast?: boolean;
}

/**
 * 印刷設定ダイアログのステップ表示レイアウトヘルパー
 * @description
 * 番号付きのステップインジケーターとタイトル、内容を並べて表示する
 */
export const StepSection = ({
  step,
  title,
  children,
  isLast = false,
}: StepSectionProps) => (
  <Box
    sx={{
      display: "grid",
      gridTemplateColumns: "36px minmax(0, 1fr)",
      columnGap: 1.5,
    }}
  >
    <Box
      sx={{ display: "flex", flexDirection: "column", alignItems: "center" }}
    >
      <Box
        sx={{
          width: 28,
          height: 28,
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13,
          fontWeight: 700,
          bgcolor: "primary.main",
          color: "common.white",
          mt: 0.25,
        }}
      >
        {step}
      </Box>
      {!isLast && (
        <Box
          sx={{
            mt: 1,
            width: 2,
            flex: 1,
            minHeight: 24,
            bgcolor: "divider",
          }}
        />
      )}
    </Box>

    <Box sx={{ pb: isLast ? 0 : 2 }}>
      <Typography variant="subtitle2" sx={{ fontWeight: "bold", mb: 1 }}>
        {title}
      </Typography>
      {children}
    </Box>
  </Box>
);
