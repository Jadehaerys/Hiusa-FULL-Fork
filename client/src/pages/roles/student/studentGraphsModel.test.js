import { describe, expect, it } from 'vitest';
import { attendanceSummary, feesSummary, formatCloseDate, hasAttendance, monthLabel, monthlyRates, monthsSummary } from './studentGraphsModel';

const month = (period, attended, missed) => ({ period, attended, missed });

describe('studentGraphsModel', () => {
  it('labels a period as its short month name', () => {
    expect(monthLabel('2026-10')).toBe('Oct');
    expect(monthLabel('2026-01')).toBe('Jan');
  });

  it('formats a closing date and tolerates a missing or bad one', () => {
    expect(formatCloseDate('2026-12-20T10:00:00Z')).toBe('Dec 20');
    expect(formatCloseDate(null)).toBe('');
    expect(formatCloseDate('not a date')).toBe('');
  });

  it('knows whether any month has a recorded event', () => {
    expect(hasAttendance([month('2026-11', 0, 0), month('2026-12', 0, 1)])).toBe(true);
    expect(hasAttendance([month('2026-11', 0, 0), month('2026-12', 0, 0)])).toBe(false);
    expect(hasAttendance([])).toBe(false);
  });

  it('returns the last two monthly rates only when both months have recorded events', () => {
    expect(monthlyRates([month('2026-11', 3, 1), month('2026-12', 1, 1)])).toEqual({ current: 50, previous: 75 });
    expect(monthlyRates([month('2026-11', 0, 0), month('2026-12', 1, 1)])).toBeNull();
    expect(monthlyRates([month('2026-11', 1, 1), month('2026-12', 0, 0)])).toBeNull();
    expect(monthlyRates([month('2026-12', 1, 1)])).toBeNull();
  });

  it('writes the fees sentence', () => {
    expect(feesSummary({ paid: 400, owed: 1100 })).toBe('You have paid ₱400.00 of the ₱1,500.00 charged to you, and ₱1,100.00 is still owed.');
  });

  it('writes the attendance sentence', () => {
    expect(attendanceSummary({ attended: 3, missed: 1, rate: 75 })).toBe('You attended 3 of 4 recorded events, a rate of 75%, and missed 1.');
  });

  it('writes the months sentence and names the current month as so far', () => {
    expect(monthsSummary([month('2026-11', 3, 1), month('2026-12', 1, 0)])).toBe(
      'Events by month, oldest first: Nov 3 attended and 1 missed, Dec 1 attended and 0 missed. Dec is the month so far.',
    );
    expect(monthsSummary([])).toBe('');
  });
});
