import { hexToRgba, normalizeHex, shade, tint } from "./colorUtils";

export const BRAND_PRIMARY_HEX = "#44C3D2";
const BRAND_SECONDARY_HEX = "#43D1B0";
const BRAND_ACCENT_HEX = "#4396D1";

const buildColorTokens = (normalizedPrimary: string) =>
  ({
    brand: {
      primary: {
        base: normalizedPrimary,
        light: tint(normalizedPrimary, 0.2),
        dark: shade(normalizedPrimary, 0.25),
        surface: tint(normalizedPrimary, 0.88),
        contrastText: "#1E2A25",
        focusRing: shade(normalizedPrimary, 0.35),
      },
      secondary: {
        base: BRAND_SECONDARY_HEX,
        light: tint(BRAND_SECONDARY_HEX, 0.18),
        dark: shade(BRAND_SECONDARY_HEX, 0.3),
        surface: tint(BRAND_SECONDARY_HEX, 0.9),
        contrastText: "#1E2A25",
      },
      accent: {
        base: BRAND_ACCENT_HEX,
        light: tint(BRAND_ACCENT_HEX, 0.15),
        dark: shade(BRAND_ACCENT_HEX, 0.2),
        surface: tint(BRAND_ACCENT_HEX, 0.92),
        contrastText: "#1E1F24",
      },
    },
    neutral: {
      50: "#F8FAF9",
      100: "#EDF1EF",
      200: "#D9E2DD",
      300: "#C3CFC7",
      400: "#A0B1A7",
      500: "#7D9288",
      600: "#5E726A",
      700: "#45574F",
      800: "#2E3D36",
      900: "#1E2A25",
    },
    feedback: {
      success: {
        base: "#1EAA6A",
        surface: "#ECF8F1",
        border: hexToRgba("#1EAA6A", 0.4),
        contrastText: "#FFFFFF",
      },
      warning: {
        base: "#E8A447",
        surface: "#FFF7EA",
        border: hexToRgba("#E8A447", 0.4),
        contrastText: "#FFFFFF",
      },
      danger: {
        base: "#D7443E",
        surface: "#FDECEC",
        border: hexToRgba("#D7443E", 0.4),
        contrastText: "#FFFFFF",
      },
      info: {
        base: "#3C7EDB",
        surface: "#EDF2FC",
        border: hexToRgba("#3C7EDB", 0.4),
        contrastText: "#1E2A25",
      },
    },
  }) as const;

type ColorTokens = ReturnType<typeof buildColorTokens>;
type SpacingTokens = {
  unit: number;
  xxs: number;
  xs: number;
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
};
type RadiusTokens = {
  sm: number;
  md: number;
  lg: number;
  xl: number;
  xxl: number;
  pill: number;
};
type TypographyTokens = ReturnType<typeof buildTypographyTokens>;
type MotionTokens = ReturnType<typeof buildMotionTokens>;

const buildTypographyTokens = () =>
  ({
    fontFamily: "'Noto Sans JP', 'Helvetica Neue', Arial, sans-serif",
    fontSize: {
      xs: 12,
      sm: 14,
      md: 16,
      lg: 18,
      xl: 20,
      display: 28,
    },
    fontWeight: {
      regular: 400,
      medium: 500,
      bold: 600,
    },
    lineHeight: {
      tight: 1.2,
      comfy: 1.4,
      relaxed: 1.6,
    },
  }) as const;

const buildShadowTokens = (color: ColorTokens) =>
  ({
    card: `0 6px 16px ${hexToRgba(color.brand.primary.base, 0.08)}`,
    overlay: "0 12px 34px rgba(17, 24, 39, 0.2)",
    focus: `0 0 0 3px ${hexToRgba(color.brand.primary.base, 0.35)}`,
  }) as const;

const buildMotionTokens = () =>
  ({
    duration: {
      fast: 120,
      medium: 200,
      slow: 320,
    },
    easing: {
      standard: "cubic-bezier(0.2, 0.8, 0.4, 1)",
      emphasized: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    },
  }) as const;

const buildHeaderComponentTokens = (
  color: ColorTokens,
  spacing: SpacingTokens,
  radius: RadiusTokens,
  typography: TypographyTokens,
  motion: MotionTokens,
) => {
  const headerLogoMaxHeight = 40;
  const headerPaddingY = spacing.sm;
  const headerMinHeight = headerLogoMaxHeight + headerPaddingY * 2;
  return {
    headerBar: {
      minHeight: headerMinHeight,
      accent: color.brand.primary.base,
      surface: color.neutral[50],
      surfaceAlt: color.brand.primary.surface,
      borderColor: hexToRgba(color.brand.primary.base, 0.14),
      contentMaxWidth: 1280,
      paddingX: spacing.lg,
      paddingY: headerPaddingY,
      innerPaddingX: 14,
      innerPaddingY: spacing.sm,
      gap: spacing.sm,
      background: color.brand.primary.base,
      textColor: color.brand.primary.contrastText,
      mutedTextColor: color.neutral[700],
      menuActiveColor: color.brand.primary.dark,
      menuActiveBackground: color.brand.primary.surface,
      menuHoverBackground: hexToRgba(color.brand.primary.base, 0.1),
      logoMaxHeight: headerLogoMaxHeight,
      mobileNavigationRadius: radius.lg,
      panelRadius: radius.xl,
      panelRadiusDesktop: 10,
      backgroundGradient: `linear-gradient(180deg,${hexToRgba(color.brand.primary.base, 0.16)} 0%,${hexToRgba(color.brand.primary.surface, 0.92)} 52%,${hexToRgba(color.neutral[50], 0.88)} 100%)`,
      panelBackground: `linear-gradient(135deg,${color.neutral[50]} 0%,${color.brand.primary.surface} 52%,#FFFFFF 100%)`,
      shadow: "0 24px 40px -34px rgba(15,23,42,0.26)",
    },
    headerMenu: {
      gap: spacing.sm,
      itemHeight: 32,
      paddingX: spacing.sm,
      borderRadius: radius.sm,
      fontWeight: typography.fontWeight.medium,
      color: color.brand.primary.contrastText,
      activeColor: color.brand.primary.base,
      activeBackground: color.brand.primary.contrastText,
      hoverBackground: "rgba(255, 255, 255, 0.16)",
      transitionMs: motion.duration.fast,
    },
    headerActions: {
      iconColor: color.brand.primary.contrastText,
      iconHoverBackground: "rgba(255, 255, 255, 0.16)",
      iconSize: 40,
      iconSizeSm: 28,
      buttonBorder: hexToRgba(color.brand.primary.dark, 0.12),
      buttonBackground: "rgba(255, 255, 255, 0.78)",
      buttonText: color.neutral[700],
      popoverWidth: 320,
      popoverMinWidth: 280,
      popoverMaxHeight: 560,
      popoverTopOffset: spacing.md,
      popoverHeight: 400,
      popoverPadding: spacing.md,
      popoverGap: spacing.md,
      popoverRadius: radius.lg,
      popoverSurface: "#FFFFFF",
      popoverSurfaceAlt: "#FFFFFF",
      popoverBorder: "1px solid rgba(15, 23, 42, 0.18)",
      popoverShadow:
        "0 28px 56px rgba(15, 23, 42, 0.28), 0 0 0 1px rgba(255, 255, 255, 0.9) inset",
      popoverBorderWidth: 4,
      popoverBorderColor: color.brand.primary.base,
      gridGap: spacing.xs,
      gridItemPadding: spacing.sm,
      gridHoverBackground: color.neutral[100],
      gridItemMinHeight: 72,
      gridItemBorder: `1px solid ${color.neutral[300]}`,
      gridItemHoverBorderColor: hexToRgba(color.brand.primary.dark, 0.28),
      gridItemShadow: "0 1px 2px rgba(15, 23, 42, 0.06)",
      gridItemFocusOutline: `2px solid ${hexToRgba(color.brand.primary.base, 0.45)}`,
      gridIconSize: 26,
      iconSurface: "rgb(223 241 231)",
      sectionIndicatorSize: spacing.sm,
      sectionDivider: "rgb(193 217 203)",
      emptyStateColor: color.neutral[500],
      personalLinkErrorColor: "rgb(180 35 24)",
      sectionTitle: {
        fontWeight: typography.fontWeight.bold,
        letterSpacing: 0.5,
        marginBottom: spacing.sm,
      },
      interaction: {
        transitionDuration: 160,
        transitionEasing: "ease",
      },
    },
    headerSignButton: {
      gap: spacing.sm,
      paddingX: spacing.lg,
      borderRadius: radius.sm,
      fontWeight: typography.fontWeight.medium,
      textColor: color.neutral[900],
    },
  } as const;
};

const buildHeadingComponentTokens = (
  color: ColorTokens,
  spacing: SpacingTokens,
  typography: TypographyTokens,
) =>
  ({
    heading: {
      level: {
        page: {
          textColor: color.neutral[900],
          fontSizeMobile: 28,
          fontSizeDesktop: 36,
          fontWeight: typography.fontWeight.bold,
          lineHeight: typography.lineHeight.tight,
          letterSpacing: "-0.03em",
        },
        section: {
          textColor: color.neutral[900],
          fontSizeMobile: 20,
          fontSizeDesktop: 28,
          fontWeight: typography.fontWeight.bold,
          lineHeight: typography.lineHeight.comfy,
          letterSpacing: "-0.02em",
        },
        subsection: {
          textColor: color.neutral[900],
          fontSizeMobile: 16,
          fontSizeDesktop: 18,
          fontWeight: typography.fontWeight.bold,
          lineHeight: typography.lineHeight.comfy,
          letterSpacing: "-0.01em",
        },
      },
      appearance: {
        hero: {
          maxWidth: "24ch",
        },
        standard: {
          maxWidth: "100%",
        },
        quiet: {
          maxWidth: "100%",
        },
      },
      page: {
        accentColor: color.brand.primary.base,
        borderWidth: 5,
        paddingLeft: spacing.sm,
        textColor: color.neutral[900],
        fontSizeMobile: 28,
        fontSizeDesktop: 36,
        fontWeight: typography.fontWeight.bold,
        lineHeight: typography.lineHeight.tight,
        letterSpacing: "-0.03em",
      },
      section: {
        accentColor: color.brand.primary.base,
        borderWidth: 4,
        paddingLeft: spacing.sm,
        textColor: color.neutral[900],
        fontSizeMobile: 20,
        fontSizeDesktop: 28,
        fontWeight: typography.fontWeight.bold,
        lineHeight: typography.lineHeight.comfy,
        letterSpacing: "-0.02em",
      },
      subsection: {
        accentColor: color.brand.primary.base,
        textColor: color.neutral[900],
        fontSizeMobile: 16,
        fontSizeDesktop: 18,
        fontWeight: typography.fontWeight.bold,
        lineHeight: typography.lineHeight.comfy,
        letterSpacing: "-0.01em",
      },
    },
    headline: {
      accentColor: color.brand.primary.base,
      borderWidth: 5,
      paddingLeft: spacing.sm,
      textColor: color.neutral[900],
    },
    title: {
      accentColor: color.brand.primary.base,
      borderWidth: 5,
      paddingLeft: spacing.sm,
      textColor: color.neutral[900],
    },
  }) as const;

const createDesignTokens = (brandPrimaryHex: string = BRAND_PRIMARY_HEX) => {
  const color = buildColorTokens(normalizeHex(brandPrimaryHex));

  const spacing = {
    unit: 4,
    xxs: 2,
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    xxl: 32,
  } as const;

  const radius = {
    sm: 2,
    md: 4,
    lg: 6,
    xl: 8,
    xxl: 12,
    pill: 999,
  } as const;

  const typography = buildTypographyTokens();
  const shadow = buildShadowTokens(color);
  const motion = buildMotionTokens();

  const headerComponents = buildHeaderComponentTokens(
    color,
    spacing,
    radius,
    typography,
    motion,
  );
  const headingComponents = buildHeadingComponentTokens(
    color,
    spacing,
    typography,
  );

  const component = {
    shiftBoard: {
      rowGap: spacing.md,
      columnGap: spacing.sm,
      cellRadius: radius.sm,
      highlightBackground: color.brand.primary.surface,
      highlightBorder: color.brand.primary.base,
      dropShadow: shadow.card,
    },
    workflowList: {
      cardRadius: radius.md,
      cardShadow: shadow.card,
      filterShell: {
        background: `linear-gradient(180deg, ${hexToRgba(color.neutral[50], 0.98)} 0%, ${hexToRgba(color.brand.primary.surface, 0.7)} 100%)`,
        borderColor: hexToRgba(color.brand.primary.base, 0.15),
        radius: radius.xl,
        insetShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.8)",
      },
      resultTable: {
        background: `linear-gradient(180deg, ${hexToRgba("#FFFFFF", 0.98)} 0%, ${hexToRgba(color.neutral[50], 0.94)} 100%)`,
        borderColor: hexToRgba(color.brand.primary.base, 0.15),
        radius: 10,
        insetShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.82)",
        headerBackground: `linear-gradient(180deg, ${hexToRgba(color.brand.primary.surface, 0.72)} 0%, ${hexToRgba(color.neutral[50], 0.58)} 100%)`,
        headerBorderColor: hexToRgba(color.neutral[200], 0.8),
        rowBorderColor: hexToRgba(color.neutral[200], 0.6),
        rowHoverBackground: hexToRgba(color.brand.primary.surface, 0.5),
        rowHoverBorderColor: hexToRgba(color.brand.primary.base, 0.5),
      },
      mobileCard: {
        background: "#FFFFFF",
        borderColor: "transparent",
        radius: 10,
        accentWidth: 3,
        shadow: "0 18px 38px -30px rgba(15, 23, 42, 0.22)",
        hoverBorderColor: hexToRgba(color.brand.primary.base, 0.35),
        hoverAccentColor: hexToRgba(color.brand.primary.base, 0.55),
        hoverBackground: hexToRgba(color.brand.primary.surface, 0.35),
        dividerColor: color.neutral[100],
      },
      statusChip: {
        borderRadius: radius.pill,
        fontSize: typography.fontSize.sm,
        gap: spacing.xs,
        paddingX: spacing.sm,
        transitionMs: motion.duration.fast,
        transitionEasing: motion.easing.standard,
        fontWeight: typography.fontWeight.medium,
        fallback: {
          base: color.neutral[700],
          surface: color.neutral[100],
          border: hexToRgba(color.neutral[700], 0.4),
        },
      },
    },
    adminPanel: {
      headerHeight: 64,
      sectionSpacing: spacing.lg,
      dividerColor: color.neutral[200],
      surface: color.brand.secondary.surface,
    },
    formControl: {
      surface: "#FFFFFF",
      textColor: color.neutral[900],
      borderColor: color.neutral[300],
      hoverBorderColor: color.neutral[400],
      labelColor: color.neutral[700],
      focusBorderColor: color.brand.primary.base,
      focusRingColor: hexToRgba(color.brand.primary.base, 0.25),
      disabledSurface: color.neutral[100],
      disabledTextColor: color.neutral[500],
      menuSurface: "#FFFFFF",
      menuBorderColor: color.neutral[200],
      menuSelectedSurface: color.brand.primary.surface,
      menuSelectedTextColor: color.brand.primary.dark,
      errorBorderColor: color.feedback.danger.base,
      errorRingColor: hexToRgba(color.feedback.danger.base, 0.2),
    },
    adminWorkflow: {
      detail: {
        panel: {
          background: "#FFFFFF",
          borderColor: color.neutral[200],
          radius: radius.lg,
          shadow: "0 18px 40px rgba(15, 23, 42, 0.08)",
        },
        hero: {
          background: `linear-gradient(135deg, ${hexToRgba(color.brand.primary.base, 0.1)}, ${hexToRgba(color.brand.secondary.base, 0.04)})`,
          borderColor: hexToRgba(color.brand.primary.base, 0.18),
          titleColor: color.neutral[900],
        },
        sectionTitleColor: color.neutral[900],
        loadingTextColor: color.neutral[600],
      },
    },
    attendanceEditor: {
      timeInput: {
        radius: 12,
        surface: "#FFFFFF",
        borderColor: color.neutral[400],
        textColor: color.neutral[900],
        placeholderColor: color.neutral[400],
        disabledSurface: color.neutral[100],
        disabledBorderColor: color.neutral[400],
        disabledTextColor: color.neutral[500],
        focusBorderColor: color.brand.primary.base,
        focusRingColor: color.brand.primary.surface,
        highlightBorderColor: color.brand.primary.dark,
        highlightRingColor: color.brand.primary.surface,
        insetShadow: "inset 0 1px 0 rgba(255,255,255,0.72)",
      },
      header: {
        background: `linear-gradient(135deg, ${hexToRgba(color.neutral[50], 0.98)} 0%, ${hexToRgba(color.brand.primary.surface, 0.92)} 58%, ${hexToRgba("#FFFFFF", 0.98)} 100%)`,
        borderColor: hexToRgba(color.brand.primary.base, 0.15),
        textColor: color.neutral[900],
        descriptionColor: color.neutral[500],
        desktopRadius: 16,
        mobileRadius: 14,
        desktopShadow: "0 28px 60px -42px rgba(15,23,42,0.35)",
        mobileShadow: "0 24px 54px -40px rgba(15,23,42,0.35)",
      },
      saveProgress: {
        trackBackground: color.brand.primary.surface,
        indicatorBackground: color.brand.primary.base,
        textColor: color.neutral[600],
      },
    },
    attendanceCalendar: {
      shell: {
        background: "#FFFFFF",
        borderColor: color.neutral[200],
        simpleRadius: radius.sm,
        standardRadius: 28,
        simplePadding: spacing.lg,
        standardPadding: 20,
        largePadding: spacing.xl,
      },
      titleColor: color.neutral[900],
      mutedTextColor: color.neutral[600],
    },
    dailyReport: {
      hero: {
        background: `linear-gradient(135deg, ${color.neutral[50]} 0%, ${color.brand.secondary.surface} 58%, #FFFFFF 100%)`,
        borderColor: hexToRgba(color.brand.secondary.base, 0.2),
        radius: radius.xl,
        shadow: "0 28px 60px -42px rgba(15, 23, 42, 0.35)",
        titleColor: color.neutral[900],
        descriptionColor: color.neutral[600],
      },
      panel: {
        background: "rgba(255, 255, 255, 0.9)",
        borderColor: hexToRgba(color.brand.secondary.base, 0.2),
        radius: radius.xl,
        shadow: "0 24px 54px -40px rgba(15, 23, 42, 0.35)",
      },
      action: {
        radius: radius.md,
        primaryBackground: color.brand.primary.base,
        primaryHoverBackground: color.brand.primary.dark,
        secondaryBorderColor: color.neutral[300],
        secondaryTextColor: color.neutral[700],
      },
    },
    adminStaff: {
      formHero: {
        background: `linear-gradient(135deg, ${color.brand.primary.surface} 0%, ${color.brand.secondary.surface} 100%)`,
        borderColor: hexToRgba(color.brand.primary.base, 0.2),
        radius: 18,
        paddingX: spacing.xl,
        paddingY: spacing.lg,
        descriptionColor: color.neutral[700],
      },
      formSurface: {
        background: "rgba(255, 255, 255, 0.95)",
        borderColor: hexToRgba(color.brand.primary.base, 0.12),
        radius: radius.xl,
      },
      identifierChip: {
        background: color.brand.primary.surface,
        borderColor: hexToRgba(color.brand.primary.base, 0.2),
        textColor: color.neutral[700],
        radius: radius.pill,
        paddingX: 10,
        paddingY: spacing.xs,
      },
    },
    ...headerComponents,
    breadcrumbs: {
      gap: spacing.sm,
      separatorColor: color.neutral[400],
      linkColor: color.brand.primary.base,
      textColor: color.neutral[700],
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.medium,
    },
    groupContainer: {
      borderWidth: 1,
      accentWidth: 6,
      accentWidthMobile: 4,
      borderColor: color.neutral[200],
      accentColor: color.neutral[200],
      borderRadius: radius.md,
      padding: spacing.lg,
      paddingMobile: spacing.md,
      background: "#FFFFFF",
      shadow: shadow.card,
      headerGap: spacing.sm,
      contentGap: spacing.sm,
      countColor: color.neutral[500],
      collapseButtonSize: spacing.xxl,
      collapseButtonTextColor: color.neutral[600],
      collapseButtonHoverTextColor: color.neutral[900],
      collapseButtonHoverBackground: color.neutral[100],
    },
    quickDailyReport: {
      radius: radius.md,
      iconButtonSize: 36,
      modalZIndex: 50,
      cardBorderColor: "rgba(226, 232, 240, 0.8)",
      cardGradientStart: "#FFFFFF",
      cardGradientEnd: "#F8FAFC",
      cardShadow: "0 30px 60px -48px rgba(15,23,42,0.45)",
      panelBorderColor: "rgba(255, 255, 255, 0.7)",
      panelBackground: "rgba(255, 255, 255, 0.7)",
      controlBackground: color.neutral[100],
      controlHoverBackground: color.neutral[200],
      controlText: color.neutral[600],
      controlHoverText: color.neutral[900],
      mutedText: color.neutral[500],
      submittedText: "rgb(4 120 87)",
      inputBorderColor: "rgb(203 213 225)",
      inputDisabledBackground: "rgb(241 245 249)",
      inputFocusBorderColor: color.brand.primary.base,
      inputFocusRingColor: color.brand.primary.surface,
      primaryGradientStart: color.brand.primary.base,
      primaryGradientEnd: color.brand.secondary.base,
      primaryShadow: `0 16px 24px -20px ${hexToRgba(color.brand.primary.base, 0.7)}`,
      loadingTrack: color.neutral[200],
      overlayBackground: "rgba(2, 6, 23, 0.5)",
      dialogShadow:
        "0 20px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)",
      dividerColor: color.neutral[200],
      dangerBorder: "rgb(254 205 211)",
      dangerSurface: "rgb(255 241 242)",
      dangerText: "rgb(159 18 57)",
    },
    timeRecorder: {
      actionCard: {
        minHeight: 140,
        borderRadius: 28,
        padding: 20,
        borderWidth: 1,
        disabledBorderColor: "rgb(203 213 225)",
        disabledBackground: "rgb(226 232 240)",
        disabledTextColor: "rgb(100 116 139)",
        disabledMutedColor: "rgb(148 163 184)",
        primarySurface: color.brand.primary.surface,
        primaryDeep: color.brand.primary.dark,
        dangerSurface: "rgb(254 242 242)",
        dangerDeep: "rgb(185 28 28)",
        infoSurface: "rgb(239 246 255)",
        indigoBase: "rgb(220 38 38)",
        indigoDeep: "rgb(185 28 28)",
        amberBase: "rgb(37 99 235)",
        amberDeep: "rgb(29 78 216)",
      },
      actionButton: {
        size: 120,
        borderWidth: 3,
        borderRadius: radius.pill,
        disabledBorderColor: color.neutral[300],
        disabledBackground: color.neutral[200],
      },
      restButton: {
        disabledBackground: color.neutral[200],
      },
      surface: {
        background: "#FFFFFF",
        borderColor: color.neutral[200],
        borderWidth: 1,
        borderRadius: radius.lg,
        shadow: shadow.card,
        padding: {
          xs: spacing.lg,
          md: spacing.xl,
        },
      },
      layout: {
        widthMd: 400,
        marginXMobile: spacing.lg,
      },
    },
    ...headingComponents,
    appShell: {
      background: color.neutral[50],
      textColor: color.neutral[900],
      contentBackground: color.neutral[50],
    },
    pageSection: {
      paddingX: {
        xs: spacing.lg,
        md: spacing.xxl,
      },
      paddingY: spacing.lg,
      gap: spacing.md,
      radius: radius.lg,
      background: "#FFFFFF",
      shadow: "0 12px 24px rgba(17, 24, 39, 0.06)",
      variants: {
        dashboard: {
          paddingX: {
            xs: spacing.lg,
            md: spacing.xxl,
          },
          paddingY: spacing.lg,
          gap: spacing.md,
          radius: radius.lg,
          background: "#FFFFFF",
          shadow: "0 12px 24px rgba(17, 24, 39, 0.06)",
        },
        detail: {
          paddingX: {
            xs: spacing.md,
            md: spacing.xl,
          },
          paddingY: spacing.md,
          gap: spacing.sm,
          radius: radius.md,
          background: color.brand.primary.surface,
          shadow: "0 8px 20px rgba(17, 24, 39, 0.05)",
        },
      },
    },
    page: {
      widths: {
        legacySm: 640,
        narrow: 768,
        form: 1024,
        content: 1280,
        dashboard: 1280,
        wide: 1360,
      },
      paddingX: {
        xs: spacing.lg,
        md: spacing.xxl,
      },
      paddingTop: spacing.xl,
      sectionGap: spacing.lg,
    },
    footer: {
      accent: color.brand.secondary.base,
      background: `linear-gradient(180deg, ${color.neutral[50]} 0%, ${color.brand.primary.surface} 100%)`,
      borderColor: hexToRgba(color.brand.primary.base, 0.12),
      textColor: color.neutral[700],
      mutedTextColor: color.neutral[600],
      paddingX: spacing.lg,
      paddingY: spacing.md,
      contentMaxWidth: 960,
    },
    highlightAnimation: {
      duration: 2500,
      pulseDuration: 2000,
      transitionDuration: motion.duration.medium,
      borderWidth: 2,
      borderRadius: radius.md,
      background: "#FFE082",
      backgroundSoft: "#FFF9C4",
      borderColor: "#FFC107",
      shadow: "0 0 12px rgba(255, 193, 7, 0.6)",
      shadowSoft: "0 0 8px rgba(255, 193, 7, 0.4)",
      pulseShadow: "0 0 15px rgba(255, 193, 7, 0.7)",
    },
  } as const;

  return {
    color,
    spacing,
    radius,
    zIndex: {
      dropdown: 50,
      modal: 50,
    },
    typography,
    shadow,
    motion,
    component,
  } as const;
};

export type DesignTokens = ReturnType<typeof createDesignTokens>;

export type DesignTokenOverrides = {
  brandPrimary?: string;
};

export const DESIGN_TOKENS = createDesignTokens();

export const getDesignTokens = (overrides?: DesignTokenOverrides) => {
  if (!overrides?.brandPrimary) {
    return DESIGN_TOKENS;
  }

  const candidate = normalizeHex(overrides.brandPrimary);
  if (candidate === DESIGN_TOKENS.color.brand.primary.base) {
    return DESIGN_TOKENS;
  }

  return createDesignTokens(candidate);
};
