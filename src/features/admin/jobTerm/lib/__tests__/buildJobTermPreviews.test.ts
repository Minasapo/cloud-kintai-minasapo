import dayjs from "dayjs";

import {
  adjustJobTermCloseDate,
  buildJobTermPreviews,
  getNonWorkingDayReasons,
} from "../buildJobTermPreviews";

const defaultOptions: Parameters<typeof buildJobTermPreviews>[0] = {
  startMonth: dayjs("2025-01-01"),
  closingDay: 31,
  monthCount: 1,
  adjustDirection: "previous",
  existingCloseDates: [],
  considerWeekend: false,
  considerHolidayCalendar: false,
  considerCompanyHolidayCalendar: false,
  holidaySet: new Set(),
  companyHolidaySet: new Set(),
};

describe("buildJobTermPreviews", () => {
  test.each([
    {
      startMonth: "2025-01-01",
      closingDay: 31,
      expectedStartDate: "2025-01-01",
      expectedEndDate: "2025-01-31",
    },
    {
      startMonth: "2025-02-01",
      closingDay: 31,
      expectedStartDate: "2025-01-29",
      expectedEndDate: "2025-02-28",
    },
  ])(
    "締め日が月の日数を超える場合を含め、集計期間を生成すること",
    ({ startMonth, closingDay, expectedStartDate, expectedEndDate }) => {
      const previews = buildJobTermPreviews({
        ...defaultOptions,
        startMonth: dayjs(startMonth),
        closingDay,
      });

      expect(previews).toHaveLength(1);
      expect(previews[0].startDate.format("YYYY-MM-DD")).toBe(
        expectedStartDate,
      );
      expect(previews[0].endDate.format("YYYY-MM-DD")).toBe(expectedEndDate);
    },
  );

  it("休日カレンダーと土日を理由として前倒しすること", () => {
    const previews = buildJobTermPreviews({
      ...defaultOptions,
      startMonth: dayjs("2025-06-01"),
      closingDay: 21,
      considerWeekend: true,
      considerHolidayCalendar: true,
      holidaySet: new Set(["2025-06-21"]),
    });

    expect(previews[0].endDate.format("YYYY-MM-DD")).toBe("2025-06-20");
    expect(previews[0].adjustmentReason).toBe("土日・休日カレンダーのため前倒し");
  });

  it("非稼働日を後ろ倒しし、非稼働日の理由を返すこと", () => {
    const options = {
      ...defaultOptions,
      considerWeekend: true,
      adjustDirection: "next" as const,
    };
    const target = dayjs("2025-06-28");

    expect(getNonWorkingDayReasons(target, options)).toEqual(["土日"]);
    expect(
      adjustJobTermCloseDate(target, options).adjusted.format("YYYY-MM-DD"),
    ).toBe("2025-06-30");
  });

  it("前月の前倒しで空白ができる場合、次月の開始日をスライドすること", () => {
    const previews = buildJobTermPreviews({
      ...defaultOptions,
      startMonth: dayjs("2025-05-01"),
      monthCount: 2,
      considerWeekend: true,
      considerHolidayCalendar: true,
      holidaySet: new Set(["2025-05-29", "2025-05-30", "2025-05-31"]),
    });

    expect(previews[0].endDate.format("YYYY-MM-DD")).toBe("2025-05-28");
    expect(previews[1].startDate.format("YYYY-MM-DD")).toBe("2025-05-29");
    expect(previews[1].adjustmentReason).toBe(
      "前月前倒し分2日開始日スライド",
    );
  });

  test.each([
    ["開始月が未入力の場合", { startMonth: null }],
    ["締め日が未入力の場合", { closingDay: null }],
    ["登録月数が未入力の場合", { monthCount: null }],
  ])("%s、空のプレビューを返すこと", (_, overrides) => {
    expect(
      buildJobTermPreviews({
        ...defaultOptions,
        ...overrides,
      }),
    ).toEqual([]);
  });
});
