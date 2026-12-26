import type { Snippet } from 'svelte';
import type { EdsIcon } from '../icon/types.js';
import type { LoadStatusProps } from '../load-region/types.js';

/** Figma's Size: rows on Component/Height. S is dense; L puts a column's
 *  secondary value on a second line */
export type TableSize = 's' | 'm' | 'l';
/** Figma's cell Kind for a column. Selection adds the Checkbox column */
export type TableColumnKind = 'lead' | 'text' | 'meta' | 'number' | 'tag' | 'actions' | 'custom';
export type TableSortDirection = 'ascending' | 'descending';
export type TableSort = { key: string; direction: TableSortDirection };
/** Replaces the rows: Figma's Content Loading (skeleton rows) / Empty / Error */
export type TableStatus = 'loading' | 'empty' | 'error';
/** What scrolls: the table both ways, the table sideways only, or nothing
 *  (the page or view around it scrolls) */
export type TableScroll = 'both' | 'x' | 'none';

export type TableColumn<Row> = {
  /** Unique; also the default field to read from a row */
  key: string;
  /** The header text */
  label: string;
  /** Default 'text' */
  kind?: TableColumnKind;
  /** A CSS width (`240`, `'240px'`, `'30%'`); columns without one share
   *  what's left */
  width?: number | string;
  /** Shows a sort button in the header; the app sorts (C3) */
  sortable?: boolean;
  /** Default: end for number and actions, start otherwise */
  align?: 'start' | 'end';
  /** The cell's text. Default: `row[key]` */
  value?: (row: Row) => string | number | null | undefined;
  /** A second value (a description, a secondary number): on the same line
   *  at S and M, on a second line at L */
  secondary?: (row: Row) => string | number | null | undefined;
  /** Lead: an icon, or an emoji as text */
  start?: (row: Row) => EdsIcon | string | null | undefined;
};

export type TableMessages = {
  loading: string;
  empty: string;
  emptyHint: string;
  error: string;
  errorHint: string;
  retry: string;
  selectAll: string;
  /** "Select {row}" for each row's checkbox; gets the row's lead text */
  selectRow: (name: string) => string;
};

/** The LoadStatus row under the rows */
export type TableLoadStatus = Pick<
  LoadStatusProps,
  'status' | 'label' | 'slowText' | 'retryLabel' | 'onretry' | 'onshow'
>;

export type TableProps<Row> = {
  /** The table's name (a caption, visually hidden unless showCaption) */
  caption: string;
  showCaption?: boolean;
  columns: TableColumn<Row>[];
  rows: Row[];
  /** A stable key per row. Default: `row.id` */
  rowKey?: (row: Row) => string;
  /** Default 'm' */
  size?: TableSize;
  /** Vertical lines between columns (Figma's Column rule) */
  columnRules?: boolean;
  /** Keeps the first column (after the Checkbox column) in view when the
   *  table scrolls sideways */
  stickyFirstColumn?: boolean;
  /** The current sort, shown in the header (aria-sort, the arrow) */
  sort?: TableSort | null;
  /** A sortable header was pressed: sort the rows and pass `sort` back */
  onsort?: (sort: TableSort) => void;
  /** Makes the lead cell a link and the whole row its click target */
  rowHref?: (row: Row) => string | null | undefined;
  /** Adds the Checkbox column and select-all */
  selectable?: boolean;
  /** Bindable: the selected rows' keys */
  selected?: string[];
  /** Replaces the rows: Loading with skeleton rows, Empty and Error with a
   *  state block */
  status?: TableStatus;
  /** Loading: how many skeleton rows. Default 5 */
  skeletonRows?: number;
  /** Figma's Show load status: a LoadStatus under the rows, for "more is
   *  coming". Loading shows one by itself ("Loading…"); false turns it off,
   *  e.g. inside a LoadRegion that has its own */
  loadStatus?: TableLoadStatus | false;
  /** Error: shows a Retry button */
  onretry?: () => void;
  messages?: Partial<TableMessages>;
  /** The body scrolls under a sticky header beyond this height (a CSS length) */
  maxHeight?: number | string;
  /** 'both': the table scrolls both ways, its header sticks inside it, and
   *  room is kept for the vertical scrollbar. 'x': sideways only, no room
   *  kept. 'none': the table doesn't scroll; its header sticks to whatever
   *  scrolls around it (offset with --eds-table-sticky-top). Default: 'both'
   *  with `maxHeight`, else 'x' */
  scroll?: TableScroll;
  /** Columns of kind 'actions' */
  actions?: Snippet<[Row]>;
  /** Columns of kind 'custom' */
  cell?: Snippet<[{ row: Row; column: TableColumn<Row> }]>;
  class?: string;
};
