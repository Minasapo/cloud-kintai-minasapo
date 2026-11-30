import { designTokenVar } from "@shared/designSystem";
import { PageTitle } from "@shared/ui/typography";

import AttendanceEditBackNavigation from "../AttendanceEditBackNavigation";

type AttendanceEditPageHeaderProps = {
  title?: string;
  description?: string;
  showBackNavigation?: boolean;
  variant?: "desktop" | "mobile";
};

const HEADER_BACKGROUND = designTokenVar(
  "component.attendanceEditor.header.background",
  "linear-gradient(135deg, rgba(248, 250, 249, 0.98) 0%, rgba(233, 248, 250, 0.92) 58%, rgba(255, 255, 255, 0.98) 100%)",
);
const HEADER_BORDER = designTokenVar(
  "component.attendanceEditor.header.borderColor",
  "rgba(68, 195, 210, 0.15)",
);
const HEADER_TEXT = designTokenVar(
  "component.attendanceEditor.header.textColor",
  "#1E2A25",
);
const HEADER_DESCRIPTION = designTokenVar(
  "component.attendanceEditor.header.descriptionColor",
  "#7D9288",
);
const HEADER_DESKTOP_RADIUS = designTokenVar(
  "component.attendanceEditor.header.desktopRadius",
  "16px",
);
const HEADER_MOBILE_RADIUS = designTokenVar(
  "component.attendanceEditor.header.mobileRadius",
  "14px",
);
const HEADER_DESKTOP_SHADOW = designTokenVar(
  "component.attendanceEditor.header.desktopShadow",
  "0 28px 60px -42px rgba(15,23,42,0.35)",
);
const HEADER_MOBILE_SHADOW = designTokenVar(
  "component.attendanceEditor.header.mobileShadow",
  "0 24px 54px -40px rgba(15,23,42,0.35)",
);

export function AttendanceEditPageHeader({
  title = "勤怠編集",
  description,
  showBackNavigation = true,
  variant = "desktop",
}: AttendanceEditPageHeaderProps) {
  const isDesktop = variant === "desktop";

  return (
    <div
      data-testid="attendance-header"
      className={[
        "border",
        isDesktop
          ? "p-4 md:p-5"
          : "p-[10px]",
      ].join(" ")}
      style={{
        borderColor: HEADER_BORDER,
        background: HEADER_BACKGROUND,
        borderRadius: isDesktop ? HEADER_DESKTOP_RADIUS : HEADER_MOBILE_RADIUS,
        boxShadow: isDesktop ? HEADER_DESKTOP_SHADOW : HEADER_MOBILE_SHADOW,
        color: HEADER_TEXT,
      }}
    >
      <div className="flex flex-col gap-1.5">
        {showBackNavigation ? <AttendanceEditBackNavigation /> : null}
        <PageTitle
          className={[
            "m-0 font-bold leading-[1.15] tracking-[-0.02em]",
            isDesktop
              ? "text-[1.85rem] md:text-[2.2rem]"
              : "text-[1.9rem]",
          ].join(" ")}
        >
          {title}
        </PageTitle>
        {description ? (
          <p
            className={[
              "m-0 leading-loose",
              isDesktop
                ? "max-w-[760px] text-[0.93rem]"
                : "text-[0.88rem]",
            ].join(" ")}
            style={{ color: HEADER_DESCRIPTION }}
          >
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
