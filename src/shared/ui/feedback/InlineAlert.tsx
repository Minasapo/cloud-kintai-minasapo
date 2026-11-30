import Alert from "@mui/material/Alert";
import AlertTitle from "@mui/material/AlertTitle";
import type { ReactNode } from "react";

export type InlineAlertProps = {
  children: ReactNode;
  tone: "info" | "warning" | "error" | "success";
  icon?: ReactNode;
  className?: string;
  onClose?: () => void;
  title?: string;
};

const severityMap: Record<
  InlineAlertProps["tone"],
  "info" | "warning" | "error" | "success"
> = {
  info: "info",
  warning: "warning",
  error: "error",
  success: "success",
};

export const InlineAlert = ({
  children,
  tone,
  icon,
  className,
  onClose,
  title,
}: InlineAlertProps) => (
  <Alert
    severity={severityMap[tone]}
    icon={icon}
    onClose={onClose ? () => onClose() : undefined}
    closeText={onClose ? "閉じる" : undefined}
    className={className}
    sx={{
      borderRadius: 2,
      alignItems: "flex-start",
    }}
  >
    {title ? (
      <AlertTitle sx={{ fontWeight: 700, margin: 0 }}>{title}</AlertTitle>
    ) : null}
    {children}
  </Alert>
);
