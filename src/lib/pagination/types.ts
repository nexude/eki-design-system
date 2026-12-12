import type { HTMLAttributes } from 'svelte/elements';

/** Figma's Type on Pagination */
export type PaginationType = 'pages' | 'count' | 'compact' | 'input' | 'dots';
/** Figma's Size */
export type PaginationSize = 'm' | 'l';
/** Figma's Width: Hug sizes to the content, Fill puts the arrows at the edges */
export type PaginationWidth = 'hug' | 'fill';

export type PaginationProps = {
  /** Default 'pages' */
  type?: PaginationType;
  /** Bindable: the current page, from 1 */
  page?: number;
  /** How many pages. Count works them out from `items` and `pageSize`. A
   *  Compact stepper without `pages` has no end: its arrows call
   *  `onprevious` / `onnext` and never disable */
  pages?: number;
  /** Count: how many items in all */
  items?: number;
  /** Bindable: items per page, for Count's range and the page size Select.
   *  Default 10 */
  pageSize?: number;
  /** Figma's Show page size: "Items per page" and a Select of these sizes
   *  (Pages and Count) */
  pageSizes?: number[];
  /** Compact: replaces "Page 3 of 10", e.g. "2026" for a period stepper */
  readout?: string;
  /** Figma's Show first / last. Default: on for Input, off otherwise */
  firstLast?: boolean;
  /** Default 'm' */
  size?: PaginationSize;
  /** Default 'hug' */
  width?: PaginationWidth;
  /** Links instead of buttons: the URL of a page (URL-driven lists) */
  href?: (page: number) => string;
  /** The nav's accessible name. Default "Pagination" */
  label?: string;
  onchange?: (page: number) => void;
  /** Compact without `pages`: the arrows */
  onprevious?: () => void;
  onnext?: () => void;
} & Omit<HTMLAttributes<HTMLElement>, 'onchange'>;
