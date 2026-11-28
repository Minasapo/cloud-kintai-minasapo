import { getSimpleDayClassName } from "../calendarDayStyles";

describe("getSimpleDayClassName", () => {
  it("選択中の場合、選択スタイルを返すこと", () => {
    expect(
      getSimpleDayClassName({
        isSelected: true,
        isCurrentMonth: true,
        isSaturday: false,
        holidayLike: false,
        hasPunch: false,
      }),
    ).toContain("bg-emerald-600");
  });

  it("当月外の場合、非活性スタイルを返すこと", () => {
    expect(
      getSimpleDayClassName({
        isSelected: false,
        isCurrentMonth: false,
        isSaturday: false,
        holidayLike: false,
        hasPunch: true,
      }),
    ).toContain("text-slate-300");
  });

  it("土曜で打刻がある場合、濃い青系スタイルを返すこと", () => {
    expect(
      getSimpleDayClassName({
        isSelected: false,
        isCurrentMonth: true,
        isSaturday: true,
        holidayLike: false,
        hasPunch: true,
      }),
    ).toContain("bg-sky-300");
  });
});
