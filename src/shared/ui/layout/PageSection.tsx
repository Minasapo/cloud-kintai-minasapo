import { designTokenVar } from "@shared/designSystem";
import type { CSSProperties, HTMLAttributes } from "react";
import { forwardRef } from "react";

type PageSectionElement = "section" | "div" | "form" | "article" | "main";

type PageSectionSx = CSSProperties & {
  px?: CSSProperties["paddingLeft"];
  py?: CSSProperties["paddingTop"];
};

type PageSectionProps = HTMLAttributes<HTMLElement> & {
  variant?: "surface" | "plain";
  layoutVariant?: "dashboard" | "detail";
  component?: PageSectionElement;
  sx?: PageSectionSx;
};

const PAGE_SECTION_DASHBOARD_PADDING_X_XS = designTokenVar("spacing.lg", "16px");
const PAGE_SECTION_DASHBOARD_PADDING_X_MD = designTokenVar("spacing.xxl", "32px");
const PAGE_SECTION_DASHBOARD_PADDING_Y = designTokenVar("spacing.lg", "16px");
const PAGE_SECTION_DASHBOARD_GAP = designTokenVar("spacing.md", "12px");
const PAGE_SECTION_DASHBOARD_RADIUS = designTokenVar("radius.lg", "6px");
const PAGE_SECTION_DASHBOARD_BACKGROUND = designTokenVar(
  "color.brand.primary.contrastText",
  "rgb(255 255 255)",
);
const PAGE_SECTION_DETAIL_PADDING_X_XS = designTokenVar("spacing.md", "12px");
const PAGE_SECTION_DETAIL_PADDING_X_MD = designTokenVar("spacing.xl", "24px");
const PAGE_SECTION_DETAIL_PADDING_Y = designTokenVar("spacing.md", "12px");
const PAGE_SECTION_DETAIL_GAP = designTokenVar("spacing.sm", "8px");
const PAGE_SECTION_DETAIL_RADIUS = designTokenVar("radius.md", "4px");
const PAGE_SECTION_DETAIL_BACKGROUND = designTokenVar(
  "color.brand.primary.surface",
  "rgb(243 248 244)",
);

const VARIANT_FALLBACKS = {
  dashboard: {
    paddingX: {
      xs: PAGE_SECTION_DASHBOARD_PADDING_X_XS,
      md: PAGE_SECTION_DASHBOARD_PADDING_X_MD,
    },
    paddingY: PAGE_SECTION_DASHBOARD_PADDING_Y,
    gap: PAGE_SECTION_DASHBOARD_GAP,
    radius: PAGE_SECTION_DASHBOARD_RADIUS,
    background: PAGE_SECTION_DASHBOARD_BACKGROUND,
    shadow: "0 12px 24px rgba(17, 24, 39, 0.06)",
  },
  detail: {
    paddingX: {
      xs: PAGE_SECTION_DETAIL_PADDING_X_XS,
      md: PAGE_SECTION_DETAIL_PADDING_X_MD,
    },
    paddingY: PAGE_SECTION_DETAIL_PADDING_Y,
    gap: PAGE_SECTION_DETAIL_GAP,
    radius: PAGE_SECTION_DETAIL_RADIUS,
    background: PAGE_SECTION_DETAIL_BACKGROUND,
    shadow: "0 8px 20px rgba(17, 24, 39, 0.05)",
  },
} as const;

export default forwardRef<HTMLDivElement, PageSectionProps>(
  function PageSection(
    {
      children,
      variant = "surface",
      layoutVariant = "dashboard",
      component = "section",
      sx,
      className,
      style,
      ...rest
    },
    ref,
  ) {
    const variantFallback =
      VARIANT_FALLBACKS[layoutVariant] ?? VARIANT_FALLBACKS.dashboard;
    const variantPath = `component.pageSection.variants.${layoutVariant}`;
    const SECTION_PADDING_X = {
      xs: designTokenVar(
        `${variantPath}.paddingX.xs`,
        variantFallback.paddingX.xs,
      ),
      md: designTokenVar(
        `${variantPath}.paddingX.md`,
        variantFallback.paddingX.md,
      ),
    };
    const SECTION_PADDING_Y = designTokenVar(
      `${variantPath}.paddingY`,
      variantFallback.paddingY,
    );
    const SECTION_GAP = designTokenVar(
      `${variantPath}.gap`,
      variantFallback.gap,
    );
    const SECTION_RADIUS = designTokenVar(
      `${variantPath}.radius`,
      variantFallback.radius,
    );
    const SECTION_BACKGROUND = designTokenVar(
      `${variantPath}.background`,
      variantFallback.background,
    );
    const SECTION_SHADOW = designTokenVar(
      `${variantPath}.shadow`,
      variantFallback.shadow,
    );
    const surfaceStyles =
      variant === "surface"
        ? {
            backgroundColor: SECTION_BACKGROUND,
            borderRadius: SECTION_RADIUS,
            boxShadow: SECTION_SHADOW,
          }
        : {};
    const sectionStyle: CSSProperties = {
      ...surfaceStyles,
    };
    const sectionCssVars = sectionStyle as CSSProperties &
      Record<string, string>;
    sectionCssVars["--section-padding-x-xs"] = SECTION_PADDING_X.xs;
    sectionCssVars["--section-padding-x-md"] = SECTION_PADDING_X.md;
    sectionCssVars["--section-padding-y"] = SECTION_PADDING_Y;
    sectionCssVars["--section-gap"] = SECTION_GAP;
    const sxStyle: CSSProperties = {
      ...sx,
      paddingLeft: sx?.px ?? sx?.paddingLeft,
      paddingRight: sx?.px ?? sx?.paddingRight,
      paddingTop: sx?.py ?? sx?.paddingTop,
      paddingBottom: sx?.py ?? sx?.paddingBottom,
    };
    const mergedClassName = [
      "flex flex-col px-[var(--section-padding-x-xs)] py-[var(--section-padding-y)] gap-[var(--section-gap)] md:px-[var(--section-padding-x-md)]",
      className,
    ]
      .filter(Boolean)
      .join(" ");

    const mergedStyle = { ...sectionStyle, ...sxStyle, ...style };

    if (component === "form") {
      return (
        <form
          ref={ref as never}
          className={mergedClassName}
          style={mergedStyle}
          {...(rest as HTMLAttributes<HTMLFormElement>)}
        >
          {children}
        </form>
      );
    }

    if (component === "div") {
      return (
        <div
          ref={ref as never}
          className={mergedClassName}
          style={mergedStyle}
          {...(rest as HTMLAttributes<HTMLDivElement>)}
        >
          {children}
        </div>
      );
    }

    if (component === "article") {
      return (
        <article
          ref={ref as never}
          className={mergedClassName}
          style={mergedStyle}
          {...(rest as HTMLAttributes<HTMLElement>)}
        >
          {children}
        </article>
      );
    }

    if (component === "main") {
      return (
        <main
          ref={ref as never}
          className={mergedClassName}
          style={mergedStyle}
          {...(rest as HTMLAttributes<HTMLElement>)}
        >
          {children}
        </main>
      );
    }

    return (
      <section
        ref={ref as never}
        className={mergedClassName}
        style={mergedStyle}
        {...(rest as HTMLAttributes<HTMLElement>)}
      >
        {children}
      </section>
    );
  },
);
