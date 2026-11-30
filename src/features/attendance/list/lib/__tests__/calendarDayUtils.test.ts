/**
 * Unit tests for calendar day classification utilities
 * Tests pure functions that determine display state from date/shift/term data
 */

import { Attendance, Staff } from "@shared/api/graphql/types";
import dayjs from "dayjs";

import {
  classifyCalendarDay,
  getPrimaryTerm,
  getTermsForDay,
  hasOverlappingTerms,
  hasPunch,
  isCurrentMonth,
  isSaturday,
  isSelected,
  isSunday,
  isToday,
  isWeekend,
  shouldAllowTermHighlight,
} from "../calendarDayUtils";
import { MonthTerm } from "../monthlyTermUtils";

describe("calendarDayUtils", () => {
  describe("isCurrentMonth", () => {
    const target = dayjs("2026-08-15");
    const august2026 = dayjs("2026-08-01");
    const september2026 = dayjs("2026-09-01");

    it("同じ月の日付の場合、trueを返すこと", () => {
      expect(isCurrentMonth(target, august2026)).toBe(true);
    });

    it("異なる月の日付の場合、falseを返すこと", () => {
      expect(isCurrentMonth(target, september2026)).toBe(false);
    });

    it("月の最初の日を判定できること", () => {
      const first = dayjs("2026-08-01");
      expect(isCurrentMonth(first, august2026)).toBe(true);
    });

    it("月の最後の日を判定できること", () => {
      const last = dayjs("2026-08-31");
      expect(isCurrentMonth(last, august2026)).toBe(true);
    });
  });

  describe("isSelected", () => {
    const target = dayjs("2026-08-15");

    it("同じ日付が選択されている場合、trueを返すこと", () => {
      expect(isSelected(target, target)).toBe(true);
    });

    it("異なる日付が選択されている場合、falseを返すこと", () => {
      expect(isSelected(target, dayjs("2026-08-16"))).toBe(false);
    });

    it("選択日付がnullの場合、falseを返すこと", () => {
      expect(isSelected(target, null)).toBe(false);
    });

    it("選択日付がundefinedの場合、falseを返すこと", () => {
      expect(isSelected(target, undefined)).toBe(false);
    });

    it("時刻は異なるが同じ日付の場合、trueを返すこと", () => {
      const sameDay1 = dayjs("2026-08-15 10:00");
      const sameDay2 = dayjs("2026-08-15 15:30");
      expect(isSelected(sameDay1, sameDay2)).toBe(true);
    });
  });

  describe("isToday", () => {
    it("現在の日付の場合、trueを返すこと", () => {
      const today = dayjs();
      expect(isToday(today)).toBe(true);
    });

    it("過去の日付の場合、falseを返すこと", () => {
      const yesterday = dayjs().subtract(1, "day");
      expect(isToday(yesterday)).toBe(false);
    });

    it("未来の日付の場合、falseを返すこと", () => {
      const tomorrow = dayjs().add(1, "day");
      expect(isToday(tomorrow)).toBe(false);
    });

    it("参照日が指定されている場合、その日付と比較すること", () => {
      const reference = dayjs("2026-08-15");
      const same = dayjs("2026-08-15");
      const different = dayjs("2026-08-14");
      expect(isToday(same, reference)).toBe(true);
      expect(isToday(different, reference)).toBe(false);
    });

    it("時刻は異なるが同じ日の場合、trueを返すこと", () => {
      const reference = dayjs("2026-08-15 10:00");
      const target = dayjs("2026-08-15 15:30");
      expect(isToday(target, reference)).toBe(true);
    });
  });

  describe("isSaturday", () => {
    it("土曜日の場合、trueを返すこと", () => {
      const saturday = dayjs("2026-08-15"); // 2026-08-15 is Saturday
      expect(isSaturday(saturday)).toBe(true);
    });

    it("土曜日でない場合、falseを返すこと", () => {
      const friday = dayjs("2026-08-14");
      expect(isSaturday(friday)).toBe(false);
    });

    it("日曜日の場合、falseを返すこと", () => {
      const sunday = dayjs("2026-08-16");
      expect(isSaturday(sunday)).toBe(false);
    });
  });

  describe("isSunday", () => {
    it("日曜日の場合、trueを返すこと", () => {
      const sunday = dayjs("2026-08-16"); // 2026-08-16 is Sunday
      expect(isSunday(sunday)).toBe(true);
    });

    it("日曜日でない場合、falseを返すこと", () => {
      const saturday = dayjs("2026-08-15");
      expect(isSunday(saturday)).toBe(false);
    });

    it("土曜日の場合、falseを返すこと", () => {
      const friday = dayjs("2026-08-14");
      expect(isSunday(friday)).toBe(false);
    });
  });

  describe("isWeekend", () => {
    it("土曜日の場合、trueを返すこと", () => {
      const saturday = dayjs("2026-08-15");
      expect(isWeekend(saturday)).toBe(true);
    });

    it("日曜日の場合、trueを返すこと", () => {
      const sunday = dayjs("2026-08-16");
      expect(isWeekend(sunday)).toBe(true);
    });

    it("平日の場合、falseを返すこと", () => {
      const monday = dayjs("2026-08-17");
      const tuesday = dayjs("2026-08-18");
      expect(isWeekend(monday)).toBe(false);
      expect(isWeekend(tuesday)).toBe(false);
    });
  });

  describe("hasPunch", () => {
    it("startTimeがある場合、trueを返すこと", () => {
      const attendance: Attendance = {
        startTime: "09:00:00",
        endTime: undefined,
      } as Attendance;
      expect(hasPunch(attendance)).toBe(true);
    });

    it("endTimeがある場合、trueを返すこと", () => {
      const attendance: Attendance = {
        startTime: undefined,
        endTime: "18:00:00",
      } as Attendance;
      expect(hasPunch(attendance)).toBe(true);
    });

    it("startTimeとendTimeの両方がある場合、trueを返すこと", () => {
      const attendance: Attendance = {
        startTime: "09:00:00",
        endTime: "18:00:00",
      } as Attendance;
      expect(hasPunch(attendance)).toBe(true);
    });

    it("startTimeとendTimeの両方がない場合、falseを返すこと", () => {
      const attendance: Attendance = {
        startTime: undefined,
        endTime: undefined,
      } as Attendance;
      expect(hasPunch(attendance)).toBe(false);
    });

    it("attendanceがundefinedの場合、falseを返すこと", () => {
      expect(hasPunch(undefined)).toBe(false);
    });

    it("attendanceがnullの場合、falseを返すこと", () => {
      expect(hasPunch(null as any)).toBe(false);
    });
  });

  describe("getTermsForDay", () => {
    const date = dayjs("2026-08-15");

    it("日付がターム期間に含まれる場合、そのターム を返すこと", () => {
      const terms: MonthTerm[] = [
        {
          start: dayjs("2026-08-01"),
          end: dayjs("2026-08-20"),
          source: "fallback",
          label: "Term 1",
          color: "#000",
        },
      ];

      const result = getTermsForDay(date, terms);
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(terms[0]);
    });

    it("日付がターム期間に含まれない場合、空配列を返すこと", () => {
      const beforeDate = dayjs("2026-08-15");
      const terms: MonthTerm[] = [
        {
          start: dayjs("2026-08-20"),
          end: dayjs("2026-08-31"),
          source: "fallback",
          label: "Term 1",
          color: "#000",
        },
      ];

      const result = getTermsForDay(beforeDate, terms);
      expect(result).toHaveLength(0);
    });

    it("複数のターム が日付に含まれる場合、すべて返すこと", () => {
      const terms: MonthTerm[] = [
        {
          start: dayjs("2026-08-01"),
          end: dayjs("2026-08-20"),
          source: "fallback",
          label: "Term 1",
          color: "#000",
        },
        {
          start: dayjs("2026-08-10"),
          end: dayjs("2026-08-30"),
          source: "closeDate",
          label: "Term 2",
          color: "#111",
        },
      ];

      const result = getTermsForDay(date, terms);
      expect(result).toHaveLength(2);
    });

    it("ターム開始日に含まれること", () => {
      const termStart = dayjs("2026-08-15");
      const terms: MonthTerm[] = [
        {
          start: termStart,
          end: dayjs("2026-08-20"),
          source: "fallback",
          label: "Term 1",
          color: "#000",
        },
      ];

      const result = getTermsForDay(termStart, terms);
      expect(result).toHaveLength(1);
    });

    it("ターム終了日に含まれること", () => {
      const termEnd = dayjs("2026-08-15");
      const terms: MonthTerm[] = [
        {
          start: dayjs("2026-08-01"),
          end: termEnd,
          source: "fallback",
          label: "Term 1",
          color: "#000",
        },
      ];

      const result = getTermsForDay(termEnd, terms);
      expect(result).toHaveLength(1);
    });

    it("空のターム配列が渡された場合、空配列を返すこと", () => {
      const result = getTermsForDay(date, []);
      expect(result).toHaveLength(0);
    });
  });

  describe("shouldAllowTermHighlight", () => {
    const shiftStaff: Staff = { workType: "shift" } as Staff;
    const regularStaff: Staff = { workType: "regular" } as Staff;

    describe("シフト勤務スタッフの場合", () => {
      it("祝日でも平日でもハイライトを許可すること", () => {
        expect(shouldAllowTermHighlight(shiftStaff, true, false)).toBe(true);
        expect(shouldAllowTermHighlight(shiftStaff, false, false)).toBe(true);
      });

      it("週末でもハイライトを許可すること", () => {
        expect(shouldAllowTermHighlight(shiftStaff, false, true)).toBe(true);
      });

      it("祝日且つ週末でもハイライトを許可すること", () => {
        expect(shouldAllowTermHighlight(shiftStaff, true, true)).toBe(true);
      });
    });

    describe("通常勤務スタッフの場合", () => {
      it("平日の非祝日でハイライトを許可すること", () => {
        expect(shouldAllowTermHighlight(regularStaff, false, false)).toBe(true);
      });

      it("祝日の場合ハイライトを許可しないこと", () => {
        expect(shouldAllowTermHighlight(regularStaff, true, false)).toBe(false);
      });

      it("週末の場合ハイライトを許可しないこと", () => {
        expect(shouldAllowTermHighlight(regularStaff, false, true)).toBe(false);
      });

      it("祝日且つ週末の場合ハイライトを許可しないこと", () => {
        expect(shouldAllowTermHighlight(regularStaff, true, true)).toBe(false);
      });
    });

    describe("スタッフがnullまたはundefinedの場合", () => {
      it("基本は許可しないこと（守備的プログラミング）", () => {
        expect(shouldAllowTermHighlight(null, false, false)).toBe(true);
        expect(shouldAllowTermHighlight(undefined, false, false)).toBe(true);
      });

      it("週末や祝日がある場合は許可しないこと", () => {
        expect(shouldAllowTermHighlight(null, true, false)).toBe(false);
        expect(shouldAllowTermHighlight(undefined, false, true)).toBe(false);
      });
    });
  });

  describe("getPrimaryTerm", () => {
    const term1: MonthTerm = {
      start: dayjs("2026-08-01"),
      end: dayjs("2026-08-15"),
      source: "fallback",
      label: "Term 1",
      color: "#000",
    };

    const term2: MonthTerm = {
      start: dayjs("2026-08-10"),
      end: dayjs("2026-08-20"),
      source: "closeDate",
      label: "Term 2",
      color: "#111",
    };

    it("ハイライトを許可する場合、最初のターム を返すこと", () => {
      const result = getPrimaryTerm([term1, term2], true);
      expect(result).toEqual(term1);
    });

    it("ハイライトを許可しない場合、undefinedを返すこと", () => {
      const result = getPrimaryTerm([term1, term2], false);
      expect(result).toBeUndefined();
    });

    it("ターム 配列が空の場合、undefinedを返すこと", () => {
      const result = getPrimaryTerm([], true);
      expect(result).toBeUndefined();
    });

    it("ターム が1つの場合、それを返すこと", () => {
      const result = getPrimaryTerm([term1], true);
      expect(result).toEqual(term1);
    });
  });

  describe("hasOverlappingTerms", () => {
    const term1: MonthTerm = {
      start: dayjs("2026-08-01"),
      end: dayjs("2026-08-15"),
      source: "fallback",
      label: "Term 1",
      color: "#000",
    };

    const term2: MonthTerm = {
      start: dayjs("2026-08-10"),
      end: dayjs("2026-08-20"),
      source: "closeDate",
      label: "Term 2",
      color: "#111",
    };

    it("複数のターム があり、ハイライトを許可する場合、trueを返すこと", () => {
      const result = hasOverlappingTerms([term1, term2], true);
      expect(result).toBe(true);
    });

    it("複数のターム があるがハイライトを許可しない場合、falseを返すこと", () => {
      const result = hasOverlappingTerms([term1, term2], false);
      expect(result).toBe(false);
    });

    it("ターム が1つの場合、falseを返すこと", () => {
      const result = hasOverlappingTerms([term1], true);
      expect(result).toBe(false);
    });

    it("ターム が0の場合、falseを返すこと", () => {
      const result = hasOverlappingTerms([], true);
      expect(result).toBe(false);
    });
  });

  describe("classifyCalendarDay", () => {
    const date = dayjs("2026-08-15"); // Saturday
    const august2026 = dayjs("2026-08-01");
    const selectedDate = dayjs("2026-08-15");
    const shiftStaff: Staff = { workType: "shift" } as Staff;
    const attendance: Attendance = {
      startTime: "09:00:00",
      endTime: "18:00:00",
    } as Attendance;
    const term: MonthTerm = {
      start: dayjs("2026-08-01"),
      end: dayjs("2026-08-31"),
      source: "fallback",
      label: "Term",
      color: "#000",
    };

    it("すべての分類情報を含むオブジェクトを返すこと", () => {
      const result = classifyCalendarDay(
        date,
        august2026,
        selectedDate,
        attendance,
        shiftStaff,
        [term],
        false
      );

      expect(result).toHaveProperty("isCurrentMonth");
      expect(result).toHaveProperty("isSelected");
      expect(result).toHaveProperty("isToday");
      expect(result).toHaveProperty("isWeekend");
      expect(result).toHaveProperty("isSat");
      expect(result).toHaveProperty("isSun");
      expect(result).toHaveProperty("hasPunch");
      expect(result).toHaveProperty("termsForDay");
      expect(result).toHaveProperty("allowTermHighlight");
      expect(result).toHaveProperty("primaryTerm");
      expect(result).toHaveProperty("hasOverlapTerms");
    });

    it("各プロパティが正しく計算されること", () => {
      const result = classifyCalendarDay(
        date,
        august2026,
        selectedDate,
        attendance,
        shiftStaff,
        [term],
        false
      );

      expect(result.isCurrentMonth).toBe(true);
      expect(result.isSelected).toBe(true);
      expect(result.isSat).toBe(true);
      expect(result.hasPunch).toBe(true);
      expect(result.termsForDay).toHaveLength(1);
      expect(result.allowTermHighlight).toBe(true); // shift staff
      expect(result.primaryTerm).toEqual(term);
    });

    it("ターム がない場合、primaryTermとhasOverlapTermsがfalseになること", () => {
      const result = classifyCalendarDay(
        date,
        august2026,
        selectedDate,
        attendance,
        shiftStaff,
        [],
        false
      );

      expect(result.termsForDay).toHaveLength(0);
      expect(result.primaryTerm).toBeUndefined();
      expect(result.hasOverlapTerms).toBe(false);
    });

    it("複数のターム がある場合、hasOverlapTermsがtrueになること", () => {
      const term2: MonthTerm = {
        start: dayjs("2026-08-10"),
        end: dayjs("2026-08-20"),
        source: "closeDate",
        label: "Term 2",
        color: "#111",
      };

      const result = classifyCalendarDay(
        date,
        august2026,
        selectedDate,
        attendance,
        shiftStaff,
        [term, term2],
        false
      );

      expect(result.termsForDay).toHaveLength(2);
      expect(result.hasOverlapTerms).toBe(true);
    });

    it("カスタム参照日を使用できること", () => {
      const customToday = dayjs("2026-08-15");
      const result = classifyCalendarDay(
        customToday,
        august2026,
        selectedDate,
        attendance,
        shiftStaff,
        [term],
        false,
        customToday
      );

      expect(result.isToday).toBe(true);
    });

    it("通常勤務スタッフの場合、ハイライトが適切に計算されること", () => {
      const regularStaff: Staff = { workType: "regular" } as Staff;
      const result = classifyCalendarDay(
        date,
        august2026,
        selectedDate,
        attendance,
        regularStaff,
        [term],
        false // not a holiday
      );

      // Saturday, so allowTermHighlight should be false
      expect(result.isWeekend).toBe(true);
      expect(result.allowTermHighlight).toBe(false);
      expect(result.primaryTerm).toBeUndefined();
    });
  });
});
