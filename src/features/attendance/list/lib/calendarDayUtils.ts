/**
 * Calendar day classification and state determination utilities
 * Pure functions for determining display state from date/shift/term data
 */

import { Attendance, Staff } from "@shared/api/graphql/types";
import dayjs, { Dayjs } from "dayjs";

import { MonthTerm } from "./monthlyTermUtils";

/**
 * Determines if the date belongs to the current (display) month
 * @param date - The date to check
 * @param resolvedCurrentMonth - The month being displayed
 * @returns true if date is in the same month as resolvedCurrentMonth
 */
export const isCurrentMonth = (
  date: Dayjs,
  resolvedCurrentMonth: Dayjs
): boolean => {
  return date.isSame(resolvedCurrentMonth, "month");
};

/**
 * Determines if the date is selected
 * @param date - The date to check
 * @param selectedDate - The currently selected date
 * @returns true if date matches selectedDate
 */
export const isSelected = (
  date: Dayjs,
  selectedDate: Dayjs | null | undefined
): boolean => {
  return Boolean(selectedDate && date.isSame(selectedDate, "day"));
};

/**
 * Determines if the date is today
 * @param date - The date to check
 * @param today - Reference date (defaults to dayjs())
 * @returns true if date is the same day as today
 */
export const isToday = (date: Dayjs, today: Dayjs = dayjs()): boolean => {
  return date.isSame(today, "day");
};

/**
 * Determines if the date is a Saturday
 * @param date - The date to check
 * @returns true if date is Saturday (day 6)
 */
export const isSaturday = (date: Dayjs): boolean => {
  return date.day() === 6;
};

/**
 * Determines if the date is a Sunday
 * @param date - The date to check
 * @returns true if date is Sunday (day 0)
 */
export const isSunday = (date: Dayjs): boolean => {
  return date.day() === 0;
};

/**
 * Determines if the date is a weekend (Saturday or Sunday)
 * @param date - The date to check
 * @returns true if date is Saturday or Sunday
 */
export const isWeekend = (date: Dayjs): boolean => {
  return isSaturday(date) || isSunday(date);
};

/**
 * Determines if the attendance has recorded punch times
 * @param attendance - The attendance record
 * @returns true if attendance has startTime or endTime
 */
export const hasPunch = (attendance: Attendance | undefined): boolean => {
  return Boolean(attendance?.startTime || attendance?.endTime);
};

/**
 * Gets all terms that apply to a given date
 * @param date - The date to check
 * @param monthlyTerms - Array of monthly terms
 * @returns Terms that include the given date
 */
export const getTermsForDay = (
  date: Dayjs,
  monthlyTerms: MonthTerm[]
): MonthTerm[] => {
  return monthlyTerms.filter(
    (term) =>
      !date.isBefore(term.start, "day") && !date.isAfter(term.end, "day")
  );
};

/**
 * Determines if term highlighting should be applied for this day
 * For shift workers, terms are always highlighted.
 * For regular workers, terms are highlighted only on non-holiday/non-weekend days.
 * @param staff - Staff information including workType
 * @param holidayLike - Whether the day is a holiday/company holiday
 * @param isWeekendDay - Whether the day is a weekend
 * @returns true if terms should be visually highlighted
 */
export const shouldAllowTermHighlight = (
  staff: Staff | null | undefined,
  holidayLike: boolean,
  isWeekendDay: boolean
): boolean => {
  // Shift workers always allow term highlighting
  if (staff?.workType === "shift") {
    return true;
  }
  // Regular workers: only highlight on non-holiday, non-weekend days
  return !holidayLike && !isWeekendDay;
};

/**
 * Gets the primary (first) term to display for a day, if highlighting is allowed
 * @param termsForDay - Terms applicable to this day
 * @param allowTermHighlight - Whether term highlighting is permitted
 * @returns The first term if highlighting is allowed, undefined otherwise
 */
export const getPrimaryTerm = (
  termsForDay: MonthTerm[],
  allowTermHighlight: boolean
): MonthTerm | undefined => {
  return allowTermHighlight ? termsForDay[0] : undefined;
};

/**
 * Determines if multiple terms overlap on this day
 * Used to show a visual indicator (e.g., dot) when there are multiple terms
 * @param termsForDay - Terms applicable to this day
 * @param allowTermHighlight - Whether term highlighting is permitted
 * @returns true if there are 2+ terms and highlighting is allowed
 */
export const hasOverlappingTerms = (
  termsForDay: MonthTerm[],
  allowTermHighlight: boolean
): boolean => {
  return allowTermHighlight && termsForDay.length > 1;
};

/**
 * Comprehensive classification result for a calendar day
 */
export interface DayClassification {
  isCurrentMonth: boolean;
  isSelected: boolean;
  isToday: boolean;
  isWeekend: boolean;
  isSat: boolean;
  isSun: boolean;
  hasPunch: boolean;
  termsForDay: MonthTerm[];
  allowTermHighlight: boolean;
  primaryTerm: MonthTerm | undefined;
  hasOverlapTerms: boolean;
}

/**
 * Classifies a calendar day based on all relevant criteria
 * Combines multiple classification checks into a single result object
 * @param date - The date to classify
 * @param resolvedCurrentMonth - The month being displayed
 * @param selectedDate - The currently selected date
 * @param attendance - Optional attendance record
 * @param staff - Optional staff information
 * @param monthlyTerms - Array of monthly terms
 * @param holidayLike - Whether the day is a holiday
 * @param today - Reference date (defaults to dayjs())
 * @returns Comprehensive classification result
 */
export const classifyCalendarDay = (
  date: Dayjs,
  resolvedCurrentMonth: Dayjs,
  selectedDate: Dayjs | null | undefined,
  attendance: Attendance | undefined,
  staff: Staff | null | undefined,
  monthlyTerms: MonthTerm[],
  holidayLike: boolean,
  today: Dayjs = dayjs()
): DayClassification => {
  const termsForDay = getTermsForDay(date, monthlyTerms);
  const isWeekendDay = isWeekend(date);
  const allowTermHighlight = shouldAllowTermHighlight(
    staff,
    holidayLike,
    isWeekendDay
  );

  return {
    isCurrentMonth: isCurrentMonth(date, resolvedCurrentMonth),
    isSelected: isSelected(date, selectedDate),
    isToday: isToday(date, today),
    isWeekend: isWeekendDay,
    isSat: isSaturday(date),
    isSun: isSunday(date),
    hasPunch: hasPunch(attendance),
    termsForDay,
    allowTermHighlight,
    primaryTerm: getPrimaryTerm(termsForDay, allowTermHighlight),
    hasOverlapTerms: hasOverlappingTerms(termsForDay, allowTermHighlight),
  };
};
