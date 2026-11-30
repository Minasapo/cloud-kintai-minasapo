import { getFieldLabel } from ".";

describe("getFieldLabel", () => {
  it("フォームのラベルがあるフィールドはラベルを返す", () => {
    expect(getFieldLabel("goDirectlyFlag")).toBe("直行");
    expect(getFieldLabel("rests.0.startTime")).toBe("休憩時間");
  });

  it("対応するラベルがないフィールドはフィールド名を返す", () => {
    expect(getFieldLabel("unknownField")).toBe("unknownField");
  });
});
