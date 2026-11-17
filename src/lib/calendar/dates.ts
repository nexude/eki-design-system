// Calendar and DateInput's date rules (code inputs plan C14, C17). Dates are
// ISO strings (2026-11-17) at the edges and plain { y, m, d } inside (m is
// 1–12), so time zones never shift a day.

export type Ymd = { y: number; m: number; d: number };

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

export const toIso = ({ y, m, d }: Ymd): string => `${pad(y, 4)}-${pad(m)}-${pad(d)}`;

export function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

const valid = (y: number, m: number, d: number) =>
  Number.isInteger(y) && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m) && y >= 1;

/** An ISO date, or null */
export function fromIso(iso: string | null | undefined): Ymd | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!match) return null;
  const [y, m, d] = match.slice(1).map(Number);
  return valid(y, m, d) ? { y, m, d } : null;
}

/** Typed text as a date: d.m.yyyy, d.m.yy, d.m. (this year) or ISO. Also
 *  accepts / and - between the parts. Null when it isn't a real date */
export function parseDate(text: string, today: Ymd): Ymd | null {
  const t = text.trim();
  const iso = fromIso(t);
  if (iso) return iso;
  const match = /^(\d{1,2})[./-](\d{1,2})[./-]?(\d{2}|\d{4})?$/.exec(t);
  if (!match) return null;
  const d = Number(match[1]);
  const m = Number(match[2]);
  let y = match[3] ? Number(match[3]) : today.y;
  if (match[3]?.length === 2) y += 2000;
  return valid(y, m, d) ? { y, m, d } : null;
}

/** d.m.yyyy, as Figma's placeholder */
export const formatDate = ({ y, m, d }: Ymd): string => `${d}.${m}.${y}`;

export const compare = (a: Ymd, b: Ymd): number => a.y - b.y || a.m - b.m || a.d - b.d;
export const same = (a: Ymd | null, b: Ymd | null): boolean => !!a && !!b && compare(a, b) === 0;

function fromDate(date: Date): Ymd {
  return { y: date.getUTCFullYear(), m: date.getUTCMonth() + 1, d: date.getUTCDate() };
}
const toDate = ({ y, m, d }: Ymd) => new Date(Date.UTC(y, m - 1, d));

export const addDays = (a: Ymd, n: number): Ymd =>
  fromDate(new Date(toDate(a).getTime() + n * 86_400_000));

/** Months later, the day kept or clamped to the month's last day */
export function addMonths(a: Ymd, n: number): Ymd {
  const total = a.y * 12 + (a.m - 1) + n;
  const y = Math.floor(total / 12);
  const m = (total % 12) + 1;
  return { y, m, d: Math.min(a.d, daysInMonth(y, m)) };
}

/** 0 = Monday … 6 = Sunday */
export const weekday = (a: Ymd): number => (toDate(a).getUTCDay() + 6) % 7;

/** ISO 8601 week number (weeks start on Monday; week 1 has the first Thursday) */
export function isoWeek(a: Ymd): number {
  const thursday = addDays(a, 3 - weekday(a));
  const jan1 = { y: thursday.y, m: 1, d: 1 };
  return Math.floor((toDate(thursday).getTime() - toDate(jan1).getTime()) / (7 * 86_400_000)) + 1;
}

/** The month as weeks of 7 days from Monday; days outside it are null */
export function monthWeeks(y: number, m: number): (Ymd | null)[][] {
  const first = { y, m, d: 1 };
  const lead = weekday(first);
  const days = daysInMonth(y, m);
  const cells: (Ymd | null)[] = [
    ...Array(lead).fill(null),
    ...Array.from({ length: days }, (_, i) => ({ y, m, d: i + 1 }))
  ];
  while (cells.length % 7) cells.push(null);
  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export const inRange = (a: Ymd, min: Ymd | null, max: Ymd | null): boolean =>
  (!min || compare(a, min) >= 0) && (!max || compare(a, max) <= 0);

/** The date moved into [min, max] */
export function clampDate(a: Ymd, min: Ymd | null, max: Ymd | null): Ymd {
  if (min && compare(a, min) < 0) return min;
  if (max && compare(a, max) > 0) return max;
  return a;
}

export function todayYmd(): Ymd {
  const now = new Date();
  return { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
}
