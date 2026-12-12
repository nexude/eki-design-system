// The cells Pagination's Pages type shows (code Tabs and Pagination plan
// B2): every page up to 7, otherwise the first, the last and the current
// ±1, with ellipses between, always 7 cells so the width stays steady.

export type PageCell = number | 'ellipsis';

export function pageCells(page: number, pages: number): PageCell[] {
  const all = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (pages <= 7) return all(1, pages);
  if (page <= 4) return [...all(1, 5), 'ellipsis', pages];
  if (page >= pages - 3) return [1, 'ellipsis', ...all(pages - 4, pages)];
  return [1, 'ellipsis', page - 1, page, page + 1, 'ellipsis', pages];
}

/** Count's range: "21–30 of 100" */
export function range(page: number, pageSize: number, items: number): string {
  if (items <= 0) return '0 of 0';
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, items);
  return `${start}–${end} of ${items}`;
}
