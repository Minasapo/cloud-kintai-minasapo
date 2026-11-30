import { designTokenVar } from "@shared/designSystem";
import type { CSSProperties, ReactNode } from "react";

const FORM_HERO_BACKGROUND = designTokenVar(
  "component.adminStaff.formHero.background",
  "linear-gradient(135deg, #E9F8FA 0%, #EDFDF7 100%)",
);
const FORM_HERO_BORDER = designTokenVar(
  "component.adminStaff.formHero.borderColor",
  "rgba(68, 195, 210, 0.2)",
);
const FORM_HERO_RADIUS = designTokenVar(
  "component.adminStaff.formHero.radius",
  "18px",
);
const FORM_HERO_PADDING_X = designTokenVar(
  "component.adminStaff.formHero.paddingX",
  "24px",
);
const FORM_HERO_PADDING_Y = designTokenVar(
  "component.adminStaff.formHero.paddingY",
  "16px",
);
const FORM_HERO_DESCRIPTION = designTokenVar(
  "component.adminStaff.formHero.descriptionColor",
  "#45574F",
);
const FORM_SURFACE_BACKGROUND = designTokenVar(
  "component.adminStaff.formSurface.background",
  "rgba(255, 255, 255, 0.95)",
);
const FORM_SURFACE_BORDER = designTokenVar(
  "component.adminStaff.formSurface.borderColor",
  "rgba(68, 195, 210, 0.12)",
);
const FORM_SURFACE_RADIUS = designTokenVar(
  "component.adminStaff.formSurface.radius",
  "8px",
);
const IDENTIFIER_CHIP_BACKGROUND = designTokenVar(
  "component.adminStaff.identifierChip.background",
  "#E9F8FA",
);
const IDENTIFIER_CHIP_BORDER = designTokenVar(
  "component.adminStaff.identifierChip.borderColor",
  "rgba(68, 195, 210, 0.2)",
);
const IDENTIFIER_CHIP_TEXT = designTokenVar(
  "component.adminStaff.identifierChip.textColor",
  "#45574F",
);
const IDENTIFIER_CHIP_RADIUS = designTokenVar(
  "component.adminStaff.identifierChip.radius",
  "999px",
);
const IDENTIFIER_CHIP_PADDING_X = designTokenVar(
  "component.adminStaff.identifierChip.paddingX",
  "10px",
);
const IDENTIFIER_CHIP_PADDING_Y = designTokenVar(
  "component.adminStaff.identifierChip.paddingY",
  "4px",
);

type AdminStaffFormHeroProps = {
  title: ReactNode;
  description: string;
  actions?: ReactNode;
};

export function AdminStaffFormHero({
  title,
  description,
  actions,
}: AdminStaffFormHeroProps) {
  return (
    <section
      className="border"
      style={{
        borderColor: FORM_HERO_BORDER,
        borderRadius: FORM_HERO_RADIUS,
        background: FORM_HERO_BACKGROUND,
        padding: `${FORM_HERO_PADDING_Y} ${FORM_HERO_PADDING_X}`,
      }}
    >
      <div className="flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-center">
        <div>
          {title}
          <p className="text-sm" style={{ color: FORM_HERO_DESCRIPTION }}>
            {description}
          </p>
        </div>
        {actions ? <div className="flex flex-wrap gap-2 text-xs">{actions}</div> : null}
      </div>
    </section>
  );
}

type AdminStaffFormSurfaceProps = {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
};

export function AdminStaffFormSurface({
  children,
  className,
  style,
}: AdminStaffFormSurfaceProps) {
  return (
    <section
      className={["overflow-hidden border", className].filter(Boolean).join(" ")}
      style={{
        borderColor: FORM_SURFACE_BORDER,
        borderRadius: FORM_SURFACE_RADIUS,
        backgroundColor: FORM_SURFACE_BACKGROUND,
        ...style,
      }}
    >
      {children}
    </section>
  );
}

type AdminStaffIdentifierChipProps = {
  label: string;
  value: ReactNode;
};

export function AdminStaffIdentifierChip({
  label,
  value,
}: AdminStaffIdentifierChipProps) {
  return (
    <span
      className="inline-flex items-center border font-mono"
      style={{
        borderColor: IDENTIFIER_CHIP_BORDER,
        borderRadius: IDENTIFIER_CHIP_RADIUS,
        backgroundColor: IDENTIFIER_CHIP_BACKGROUND,
        color: IDENTIFIER_CHIP_TEXT,
        padding: `${IDENTIFIER_CHIP_PADDING_Y} ${IDENTIFIER_CHIP_PADDING_X}`,
      }}
    >
      <span className="font-bold">{label}</span>
      <span className="ml-1">{value}</span>
    </span>
  );
}