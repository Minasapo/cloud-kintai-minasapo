import { DEFAULT_THEME_COLOR } from "@shared/config/theme";

import { computeThemeColor, computeThemeTokens } from "../appConfigHelpers";

describe("テーマカラーの解決", () => {
  it("保存済みの旧デフォルトカラーを新しいPrimaryへ移行すること", () => {
    expect(computeThemeColor("#0FA85E", "#123456")).toBe(
      DEFAULT_THEME_COLOR,
    );
    expect(computeThemeTokens("#0FA85E").color.brand.primary.base).toBe(
      DEFAULT_THEME_COLOR,
    );
  });

  it("任意に設定されたテーマカラーを保持すること", () => {
    expect(computeThemeColor("#123456", DEFAULT_THEME_COLOR)).toBe("#123456");
    expect(computeThemeTokens("#123456").color.brand.primary.base).toBe(
      "#123456",
    );
  });
});