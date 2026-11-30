import { designTokenVar } from "@shared/designSystem";
import type { CSSProperties, ReactNode } from "react";

interface HeaderBarProps {
  themeColor?: string;
  logo: ReactNode;
  navigation: ReactNode;
  centerContent?: ReactNode;
  notificationsButton?: ReactNode;
  externalLinks?: ReactNode;
  signInOutButton: ReactNode;
}

const HEADER_ACCENT = designTokenVar("component.headerBar.accent", "#44C3D2");
const HEADER_SURFACE = designTokenVar("component.headerBar.surface", "#F8FAF9");
const HEADER_BORDER = designTokenVar(
  "component.headerBar.borderColor",
  "rgba(68, 195, 210, 0.14)",
);
const HEADER_TEXT = designTokenVar(
  "component.headerBar.textColor",
  "rgb(30 42 37)",
);
const HEADER_MUTED_TEXT = designTokenVar(
  "component.headerBar.mutedTextColor",
  "rgb(69 87 79)",
);
const HEADER_MENU_ACTIVE_COLOR = designTokenVar(
  "component.headerBar.menuActiveColor",
  "#33929E",
);
const HEADER_MENU_ACTIVE_BACKGROUND = designTokenVar(
  "component.headerBar.menuActiveBackground",
  "#E8F8FA",
);
const HEADER_MENU_HOVER_BACKGROUND = designTokenVar(
  "component.headerBar.menuHoverBackground",
  "rgba(68, 195, 210, 0.1)",
);
const HEADER_SIGN_BUTTON_TEXT = designTokenVar(
  "component.headerSignButton.textColor",
  "rgb(30 42 37)",
);
const HEADER_CONTENT_MAX_WIDTH = designTokenVar(
  "component.headerBar.contentMaxWidth",
  "1280px",
);
const HEADER_PADDING_X = designTokenVar("component.headerBar.paddingX", "16px");
const HEADER_PADDING_Y = designTokenVar("component.headerBar.paddingY", "10px");
const HEADER_INNER_PADDING_X = designTokenVar(
  "component.headerBar.innerPaddingX",
  "14px",
);
const HEADER_INNER_PADDING_Y = designTokenVar(
  "component.headerBar.innerPaddingY",
  "10px",
);
const HEADER_MOBILE_NAVIGATION_RADIUS = designTokenVar(
  "component.headerBar.mobileNavigationRadius",
  "6px",
);
const HEADER_PANEL_RADIUS = designTokenVar(
  "component.headerBar.panelRadius",
  "8px",
);
const HEADER_PANEL_RADIUS_DESKTOP = designTokenVar(
  "component.headerBar.panelRadiusDesktop",
  "10px",
);
const HEADER_SHADOW = designTokenVar(
  "component.headerBar.shadow",
  "0 24px 40px -34px rgba(15,23,42,0.26)",
);
const HEADER_BACKGROUND = designTokenVar(
  "component.headerBar.backgroundGradient",
  "linear-gradient(180deg,rgba(68,195,210,0.16) 0%,rgba(232,248,250,0.92) 52%,rgba(248,250,249,0.88) 100%)",
);
const HEADER_PANEL_BACKGROUND = designTokenVar(
  "component.headerBar.panelBackground",
  "linear-gradient(135deg,#F8FAF9 0%,#E8F8FA 52%,#FFFFFF 100%)",
);

export default function HeaderBar({
  themeColor,
  logo,
  navigation,
  centerContent,
  notificationsButton,
  externalLinks,
  signInOutButton,
}: HeaderBarProps) {
  const hasCenterContent = Boolean(centerContent);
  const mobileNavigation = (
    <div className="flex items-center rounded-[var(--header-navigation-radius)] bg-white/70 px-1 py-0.5 text-[color:var(--header-text)] sm:px-1.5 sm:py-1 lg:hidden">
      {navigation}
    </div>
  );
  const mobileActions = (
    <div className="flex shrink-0 flex-nowrap items-center justify-end gap-0.5 sm:gap-1">
      <div className="shrink-0 text-[color:var(--header-text)]">
        {notificationsButton}
      </div>
      <div className="shrink-0 text-[color:var(--header-text)]">
        {externalLinks}
      </div>
      {signInOutButton}
    </div>
  );

  return (
    <header
      style={
        {
          "--header-accent": themeColor ?? HEADER_ACCENT,
          "--header-surface": HEADER_SURFACE,
          "--header-border": HEADER_BORDER,
          "--header-text": HEADER_TEXT,
          "--header-surface-alt": designTokenVar(
            "component.headerBar.surfaceAlt",
            "#E8F8FA",
          ),
          "--header-panel-radius": HEADER_PANEL_RADIUS,
          "--header-panel-radius-desktop": HEADER_PANEL_RADIUS_DESKTOP,
          "--header-navigation-radius": HEADER_MOBILE_NAVIGATION_RADIUS,
          "--header-shadow": HEADER_SHADOW,
          "--header-background": HEADER_BACKGROUND,
          "--header-panel-background": HEADER_PANEL_BACKGROUND,
          "--ds-component-header-menu-color": HEADER_MUTED_TEXT,
          "--ds-component-header-menu-active-color": HEADER_MENU_ACTIVE_COLOR,
          "--ds-component-header-menu-active-background":
            HEADER_MENU_ACTIVE_BACKGROUND,
          "--ds-component-header-menu-hover-background":
            HEADER_MENU_HOVER_BACKGROUND,
          "--ds-component-header-actions-icon-color": HEADER_MUTED_TEXT,
          "--ds-component-header-actions-icon-hover-background":
            HEADER_MENU_HOVER_BACKGROUND,
          "--ds-component-header-sign-button-text-color":
            HEADER_SIGN_BUTTON_TEXT,
          "--header-content-max-width": HEADER_CONTENT_MAX_WIDTH,
          "--header-padding-x": HEADER_PADDING_X,
          "--header-padding-y": HEADER_PADDING_Y,
          "--header-inner-padding-x": HEADER_INNER_PADDING_X,
          "--header-inner-padding-y": HEADER_INNER_PADDING_Y,
        } as CSSProperties & Record<`--${string}`, string>
      }
      className="overflow-visible border-b border-[var(--header-border)] bg-[image:var(--header-background)]"
    >
      <div className="mx-auto w-full max-w-[var(--header-content-max-width)] px-2 py-2 sm:px-[var(--header-padding-x)] sm:py-[var(--header-padding-y)]">
        <div className="rounded-[var(--header-panel-radius)] border border-[var(--header-border)] bg-white text-[color:var(--header-text)] shadow-[var(--header-shadow)] sm:rounded-[var(--header-panel-radius-desktop)]">
          <div className="px-2.5 py-2 sm:px-[var(--header-inner-padding-x)] sm:py-[var(--header-inner-padding-y)]">
            <div className="mb-2 flex min-w-0 items-center justify-between gap-2 lg:hidden">
              <div className="flex min-w-0 max-w-[min(52vw,180px)] items-center overflow-hidden">
                {logo}
              </div>
              <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
                {mobileNavigation}
                {mobileActions}
              </div>
            </div>
            <div
              className={[
                "hidden min-w-0 items-center gap-1.5 md:gap-3 lg:grid",
                "grid-cols-[minmax(0,1fr)_auto]",
                hasCenterContent
                  ? "lg:grid-cols-[auto_minmax(180px,1fr)_minmax(120px,auto)_auto]"
                  : "lg:grid-cols-[auto_minmax(180px,1fr)_auto]",
              ].join(" ")}
            >
              <div className="flex min-w-0 max-w-[min(54vw,220px)] items-center overflow-hidden sm:max-w-none">
                {logo}
              </div>

              <div className="hidden min-w-0 items-center justify-start rounded-[var(--header-navigation-radius)] bg-white/70 px-1.5 py-1 lg:flex">
                {navigation}
              </div>

              {hasCenterContent && (
                <div className="hidden min-w-0 items-center justify-center lg:flex">
                  {centerContent}
                </div>
              )}

              <div className="flex shrink-0 flex-nowrap items-center justify-end gap-0.5 sm:gap-1 md:gap-1.5">
                <div className="shrink-0 text-[color:var(--header-text)]">
                  {notificationsButton}
                </div>
                <div className="shrink-0 text-[color:var(--header-text)]">
                  {externalLinks}
                </div>
                {signInOutButton}
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
