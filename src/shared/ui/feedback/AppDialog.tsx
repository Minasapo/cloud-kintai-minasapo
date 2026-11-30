import {
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  type SxProps,
  type Theme,
} from "@mui/material";
import { type ElementType, type ReactNode } from "react";

import { ProgressBar } from "./LoadingPrimitives";

type AppDialogProps = {
  open: boolean;
  title?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  onClose: () => void;
  maxWidth?: "xs" | "sm" | "md" | "lg" | "xl";
  fullWidth?: boolean;
  loading?: boolean;
  PaperSx?: SxProps<Theme>;
  titleSx?: SxProps<Theme>;
  titleComponent?: ElementType;
  contentDividers?: boolean;
  contentSx?: SxProps<Theme>;
  actionsSx?: SxProps<Theme>;
  sx?: SxProps<Theme>;
  testId?: string;
};

export default function AppDialog({
  open,
  title,
  description,
  actions,
  children,
  onClose,
  maxWidth = "sm",
  fullWidth = true,
  loading = false,
  PaperSx,
  titleSx,
  titleComponent,
  contentDividers = false,
  contentSx,
  actionsSx,
  sx,
  testId,
}: AppDialogProps) {
  if (!open) {
    return null;
  }

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth={fullWidth}
      keepMounted={false}
      sx={sx}
      PaperProps={{
        sx: PaperSx,
        ...(testId ? { "data-testid": testId } : {}),
      }}
    >
      {title && titleComponent ? (
        <DialogTitle component={titleComponent} sx={titleSx}>
          {title}
        </DialogTitle>
      ) : title ? (
        <DialogTitle sx={titleSx}>{title}</DialogTitle>
      ) : null}
      {loading && <ProgressBar />}
      <DialogContent dividers={contentDividers} sx={contentSx}>
        {description && (
          <DialogContentText sx={{ mb: children ? 2 : 0 }}>
            {description}
          </DialogContentText>
        )}
        {children}
      </DialogContent>
      {actions && <DialogActions sx={actionsSx}>{actions}</DialogActions>}
    </Dialog>
  );
}
