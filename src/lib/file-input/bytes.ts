// FileInput's file sizes: 1.3 MB, 820 kB, 12 B (decimal units, one decimal
// from MB up), in the page's language

const UNITS = ['B', 'kB', 'MB', 'GB', 'TB'];

export function formatBytes(bytes: number, locale?: string): string {
  let n = bytes;
  let unit = 0;
  while (n >= 1000 && unit < UNITS.length - 1) {
    n /= 1000;
    unit++;
  }
  const digits = unit >= 2 ? 1 : 0;
  const text = new Intl.NumberFormat(locale, { maximumFractionDigits: digits }).format(n);
  return `${text} ${UNITS[unit]}`;
}
