// Calendar and DateInput's date rules (code inputs plan C14, C17)
import { describe, expect, it } from 'vitest';
import {
  addDays,
  addMonths,
  clampDate,
  formatDate,
  fromIso,
  isoWeek,
  monthWeeks,
  parseDate,
  toIso,
  weekday
} from '../src/lib/calendar/dates.js';

const today = { y: 2026, m: 11, d: 17 };

describe('parsing and formatting', () => {
  it('reads d.m.yyyy, d.m.yy, d.m. and ISO; rejects dates that do not exist', () => {
    expect(parseDate('17.11.2026', today)).toEqual(today);
    expect(parseDate(' 1.2.26 ', today)).toEqual({ y: 2026, m: 2, d: 1 });
    expect(parseDate('24.12.', today)).toEqual({ y: 2026, m: 12, d: 24 });
    expect(parseDate('24.12', today)).toEqual({ y: 2026, m: 12, d: 24 });
    expect(parseDate('3/4/2027', today)).toEqual({ y: 2027, m: 4, d: 3 });
    expect(parseDate('2026-11-17', today)).toEqual(today);
    expect(parseDate('29.2.2026', today)).toBeNull();
    expect(parseDate('29.2.2028', today)).toEqual({ y: 2028, m: 2, d: 29 });
    expect(parseDate('32.1.2026', today)).toBeNull();
    expect(parseDate('tomorrow', today)).toBeNull();
    expect(parseDate('', today)).toBeNull();
  });
  it('round-trips ISO and shows d.m.yyyy', () => {
    expect(toIso({ y: 2026, m: 1, d: 5 })).toBe('2026-01-05');
    expect(fromIso('2026-02-30')).toBeNull();
    expect(formatDate({ y: 2026, m: 1, d: 5 })).toBe('5.1.2026');
  });
});

describe('date arithmetic', () => {
  it('adds days across months and years', () => {
    expect(addDays({ y: 2026, m: 12, d: 31 }, 1)).toEqual({ y: 2027, m: 1, d: 1 });
    expect(addDays({ y: 2026, m: 3, d: 1 }, -1)).toEqual({ y: 2026, m: 2, d: 28 });
  });
  it('adds months, clamping the day', () => {
    expect(addMonths({ y: 2026, m: 1, d: 31 }, 1)).toEqual({ y: 2026, m: 2, d: 28 });
    expect(addMonths({ y: 2026, m: 1, d: 15 }, -1)).toEqual({ y: 2025, m: 12, d: 15 });
    expect(addMonths({ y: 2026, m: 5, d: 15 }, 120)).toEqual({ y: 2036, m: 5, d: 15 });
  });
  it('weeks start on Monday; ISO week numbers', () => {
    expect(weekday({ y: 2026, m: 11, d: 16 })).toBe(0);
    expect(weekday({ y: 2026, m: 11, d: 22 })).toBe(6);
    expect(isoWeek(today)).toBe(47);
    expect(isoWeek({ y: 2027, m: 1, d: 1 })).toBe(53);
    expect(isoWeek({ y: 2024, m: 12, d: 30 })).toBe(1);
  });
  it('a month as Monday-first weeks with blanks', () => {
    const weeks = monthWeeks(2026, 11);
    expect(weeks).toHaveLength(6);
    expect(weeks[0].days.slice(0, 6)).toEqual(Array(6).fill(null));
    expect(weeks[0].days[6]).toEqual({ y: 2026, m: 11, d: 1 });
    expect(weeks[5].days[0]).toEqual({ y: 2026, m: 11, d: 30 });
    // Starts on a Monday: an empty week first, then one after (weeks 4–9)
    const feb = monthWeeks(2027, 2);
    expect(feb).toHaveLength(6);
    expect(feb.map((w) => isoWeek(w.monday))).toEqual([4, 5, 6, 7, 8, 9]);
    expect(feb[0].days).toEqual(Array(7).fill(null));
    expect(feb[1].days[0]).toEqual({ y: 2027, m: 2, d: 1 });
    expect(feb[5].days).toEqual(Array(7).fill(null));
  });
  it('clamps into a range', () => {
    const min = { y: 2026, m: 11, d: 10 };
    const max = { y: 2026, m: 12, d: 31 };
    expect(clampDate({ y: 2026, m: 1, d: 1 }, min, max)).toEqual(min);
    expect(clampDate({ y: 2027, m: 1, d: 1 }, min, max)).toEqual(max);
    expect(clampDate(today, min, max)).toEqual(today);
  });
});
