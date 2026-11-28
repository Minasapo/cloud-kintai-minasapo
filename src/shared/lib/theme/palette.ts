import { type DesignTokens } from "@shared/designSystem";

export const createPalette = (tokens: DesignTokens) => {
  const {
    color: { brand, feedback, neutral },
  } = tokens;
  const primaryContrastText = brand.primary.contrastText;

  return {
    primary: {
      main: brand.primary.base,
      contrastText: primaryContrastText,
    },
    secondary: {
      main: brand.secondary.base,
      contrastText: brand.secondary.contrastText,
    },
    success: {
      main: feedback.success.base,
      contrastText: feedback.success.contrastText,
    },
    error: {
      main: feedback.danger.base,
      contrastText: feedback.danger.contrastText,
    },
    warning: {
      main: feedback.warning.base,
      contrastText: feedback.warning.contrastText,
    },
    cancel: {
      main: feedback.danger.base,
      contrastText: feedback.danger.contrastText,
    },
    rest: {
      main: brand.primary.surface,
      contrastText: brand.primary.base,
    },
    clock_in: {
      main: brand.primary.base,
      contrastText: primaryContrastText,
    },
    clock_out: {
      main: feedback.danger.base,
      contrastText: feedback.danger.contrastText,
    },
    login: {
      main: brand.primary.base,
      contrastText: primaryContrastText,
    },
    logout: {
      main: feedback.danger.base,
      contrastText: feedback.danger.contrastText,
    },
    delete: {
      main: feedback.danger.base,
      contrastText: feedback.danger.contrastText,
    },
    info: {
      main: feedback.info.base,
      contrastText: feedback.info.contrastText,
    },
    neutral: {
      main: neutral[200],
      light: neutral[100],
      dark: neutral[300],
      contrastText: neutral[800],
    },
  };
};

export type AppPalette = ReturnType<typeof createPalette>;
