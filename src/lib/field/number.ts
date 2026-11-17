// NumberInput's rules (code inputs plan C12): typing accepts a comma or a
// dot as the decimal separator; the value is shown with the page's.

/** The text as a number, null when empty, NaN when it isn't a number */
export function parseNumber(text: string): number | null {
  const clean = text
    // \s also covers the no-break and narrow no-break spaces of grouping
    .replace(/\s/g, '')
    .replace(/[−‒–]/g, '-')
    .replace(',', '.');
  if (clean === '' || clean === '-') return null;
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(clean)) return NaN;
  return Number(clean);
}

/** The value as text in the locale, without grouping, so it can be edited */
export function formatNumber(value: number | null, locale?: string): string {
  if (value === null || Number.isNaN(value)) return '';
  return new Intl.NumberFormat(locale, { useGrouping: false, maximumFractionDigits: 10 }).format(
    value
  );
}

/** Steps from the value (from min, or 0, when there's none), kept within the
 *  limits and rounded to the step's decimals */
export function stepNumber(
  value: number | null,
  direction: 1 | -1,
  { step = 1, min, max }: { step?: number; min?: number; max?: number } = {}
): number {
  const decimals = (String(step).split('.')[1] ?? '').length;
  const start = value ?? min ?? 0;
  const next = Number((start + direction * step).toFixed(decimals));
  return clamp(value === null ? start : next, min, max);
}

export const clamp = (value: number, min?: number, max?: number): number =>
  Math.min(max ?? Infinity, Math.max(min ?? -Infinity, value));

/** The page's language for formatting: <html lang>, else the browser's */
export const pageLocale = (): string | undefined =>
  typeof document === 'undefined'
    ? undefined
    : document.documentElement.lang || navigator.language || undefined;
