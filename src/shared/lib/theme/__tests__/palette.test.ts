import { DESIGN_TOKENS } from "@shared/designSystem";

import { createPalette } from "../palette";

describe("createPalette", () => {
  it("ブランドSecondaryをMUI Secondaryとして提供すること", () => {
    const palette = createPalette(DESIGN_TOKENS);

    expect(palette.secondary).toEqual({
      main: "#43D1B0",
      contrastText: "#1E2A25",
    });
  });

  it("フィードバック色の文字色をPrimaryから独立して提供すること", () => {
    const palette = createPalette(DESIGN_TOKENS);

    expect(palette.primary.contrastText).toBe("#1E2A25");
    expect(palette.error.contrastText).toBe("#FFFFFF");
    expect(palette.warning.contrastText).toBe("#FFFFFF");
    expect(palette.info.contrastText).toBe("#1E2A25");
  });
});