import { BRAND_PRIMARY_HEX, DESIGN_TOKENS, getDesignTokens } from "../tokens";

describe("design tokens", () => {
  it("ロゴ配色をブランドトークンとして提供すること", () => {
    expect(BRAND_PRIMARY_HEX).toBe("#44C3D2");
    expect(DESIGN_TOKENS.color.brand).toMatchObject({
      primary: {
        base: "#44C3D2",
        contrastText: "#1E2A25",
      },
      secondary: { base: "#43D1B0" },
      accent: { base: "#4396D1" },
    });
  });

  it("フィードバックカラーをブランドカラーから独立して維持すること", () => {
    expect(DESIGN_TOKENS.color.feedback).toMatchObject({
      success: { base: "#1EAA6A" },
      warning: { base: "#E8A447" },
      danger: { base: "#D7443E" },
      info: { base: "#3C7EDB" },
    });
  });

  it("カスタムPrimaryでもサブカラーを維持すること", () => {
    const tokens = getDesignTokens({ brandPrimary: "#123456" });

    expect(tokens.color.brand.primary.base).toBe("#123456");
    expect(tokens.color.brand.secondary.base).toBe("#43D1B0");
    expect(tokens.color.brand.accent.base).toBe("#4396D1");
  });

  it("共通UIが参照するコンポーネントトークンを提供すること", () => {
    expect(DESIGN_TOKENS.component.footer).toMatchObject({
      accent: "#43D1B0",
      textColor: "#45574F",
      mutedTextColor: "#5E726A",
      contentMaxWidth: 960,
    });
    expect(DESIGN_TOKENS.component.timeRecorder.actionCard).toMatchObject({
      minHeight: 140,
      borderRadius: 28,
      primarySurface: DESIGN_TOKENS.color.brand.primary.surface,
      primaryDeep: DESIGN_TOKENS.color.brand.primary.dark,
    });
    expect(DESIGN_TOKENS.component.formControl).toMatchObject({
      borderColor: "#C3CFC7",
      focusBorderColor: "#44C3D2",
      disabledSurface: "#EDF1EF",
    });
    expect(DESIGN_TOKENS.component.adminWorkflow.detail).toMatchObject({
      panel: {
        borderColor: "#D9E2DD",
        radius: 6,
      },
      hero: {
        titleColor: "#1E2A25",
      },
      loadingTextColor: "#5E726A",
    });
    expect(DESIGN_TOKENS.component.attendanceEditor).toMatchObject({
      timeInput: {
        radius: 12,
        borderColor: "#A0B1A7",
        focusBorderColor: "#44C3D2",
        disabledSurface: "#EDF1EF",
      },
      header: {
        borderColor: "rgba(68, 195, 210, 0.15)",
        desktopRadius: 16,
        mobileRadius: 14,
      },
      saveProgress: {
        trackBackground: "#E9F8FA",
        indicatorBackground: "#44C3D2",
        textColor: "#5E726A",
      },
    });
    expect(DESIGN_TOKENS.component.attendanceCalendar).toMatchObject({
      shell: {
        background: "#FFFFFF",
        borderColor: "#D9E2DD",
        simpleRadius: 2,
        standardRadius: 28,
      },
      titleColor: "#1E2A25",
      mutedTextColor: "#5E726A",
    });
    expect(DESIGN_TOKENS.component.workflowList).toMatchObject({
      filterShell: { radius: 8 },
      resultTable: { radius: 10 },
      mobileCard: {
        background: "#FFFFFF",
        radius: 10,
        accentWidth: 3,
      },
    });
    expect(DESIGN_TOKENS.component.dailyReport).toMatchObject({
      hero: { radius: 8, titleColor: "#1E2A25" },
      panel: { radius: 8 },
      action: { radius: 4, primaryBackground: "#44C3D2" },
    });
    expect(DESIGN_TOKENS.component.adminStaff).toMatchObject({
      formHero: {
        borderColor: "rgba(68, 195, 210, 0.2)",
        radius: 18,
        paddingX: 24,
        paddingY: 16,
      },
      formSurface: {
        borderColor: "rgba(68, 195, 210, 0.12)",
        radius: 8,
      },
      identifierChip: {
        background: "#E9F8FA",
        borderColor: "rgba(68, 195, 210, 0.2)",
        textColor: "#45574F",
        radius: 999,
      },
    });
  });
});