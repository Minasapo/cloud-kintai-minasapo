import { designTokenVar } from "@shared/designSystem";
import { AppButton } from "@shared/ui/button";
import StaffIcon from "@shared/ui/icon/StaffIcon";

const SIGN_BUTTON_GAP = designTokenVar("component.headerSignButton.gap", "8px");
const signButtonSx = {
  minWidth: 0,
  minHeight: designTokenVar("component.headerMenu.itemHeight", "32px"),
  paddingX: designTokenVar("component.headerMenu.paddingX", "8px"),
  borderRadius: designTokenVar("component.headerBar.panelRadius", "8px"),
  fontWeight: designTokenVar("component.headerSignButton.fontWeight", "500"),
  whiteSpace: "nowrap",
  color: designTokenVar("component.headerBar.mutedTextColor", "rgb(69 87 79)"),
  "&:hover, &.Mui-focusVisible": {
    backgroundColor: designTokenVar(
      "component.headerBar.menuHoverBackground",
      "rgba(68, 195, 210, 0.1)",
    ),
  },
};

export interface SignInOutButtonProps {
  isAuthenticated: boolean;
  isConfiguring?: boolean;
  staffName?: string;
  onSignIn: () => void;
  onSignOut: () => void;
}

const SignInOutButton = ({
  isAuthenticated,
  isConfiguring = false,
  staffName,
  onSignIn,
  onSignOut,
}: SignInOutButtonProps) => {
  if (isConfiguring) {
    return null;
  }

  return (
    <div className="flex items-center" style={{ gap: SIGN_BUTTON_GAP }}>
      <AppButton
        variant="ghost"
        tone="neutral"
        size="sm"
        onClick={isAuthenticated ? onSignOut : onSignIn}
        sx={signButtonSx}
      >
        {isAuthenticated ? "ログアウト" : "ログイン"}
      </AppButton>
      {isAuthenticated && staffName && <StaffIcon name={staffName} />}
    </div>
  );
};

export default SignInOutButton;
