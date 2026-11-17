// The listbox rules shared by Select and PhoneInput's country picker (code
// inputs plan C13, C15): moving the active option past disabled ones, and
// typeahead.

export type ListOption = {
  value: string;
  label: string;
  /** Secondary text at the end of the row (a dial code) */
  detail?: string;
  disabled?: boolean;
};

/** The next enabled option from `from` in `dir`, stopping at the ends; -1 if none */
export function nextOption(options: ListOption[], from: number, dir: 1 | -1, steps = 1): number {
  let found = -1;
  let moved = 0;
  for (let i = from + dir; i >= 0 && i < options.length; i += dir) {
    if (options[i].disabled) continue;
    found = i;
    if (++moved >= steps) break;
  }
  return found === -1 ? (options[from] && !options[from].disabled ? from : -1) : found;
}

export const firstOption = (options: ListOption[]) => nextOption(options, -1, 1);
export const lastOption = (options: ListOption[]) => nextOption(options, options.length, -1);

/** The first enabled option after `from` (wrapping) whose label starts with
 *  the query; a query of one repeated letter cycles through that letter */
export function matchOption(options: ListOption[], from: number, query: string): number {
  const q = query.toLocaleLowerCase();
  const same = q.length > 1 && [...q].every((c) => c === q[0]);
  const search = same ? q[0] : q;
  const n = options.length;
  // A longer query keeps the current option if it still matches
  const start = q.length > 1 && !same ? from - 1 : from;
  for (let step = 1; step <= n; step++) {
    const i = (((start + step) % n) + n) % n;
    const o = options[i];
    if (!o.disabled && o.label.toLocaleLowerCase().startsWith(search)) return i;
  }
  return -1;
}

/** Collects typed characters into a query that resets after a pause */
export function typeaheadBuffer(pause = 500) {
  let query = '';
  let timer: ReturnType<typeof setTimeout> | undefined;
  return (char: string) => {
    clearTimeout(timer);
    query += char;
    timer = setTimeout(() => (query = ''), pause);
    return query;
  };
}

/** A printable character with no modifier: typeahead */
export const isPrintable = (event: KeyboardEvent) =>
  event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey && event.key !== ' ';
