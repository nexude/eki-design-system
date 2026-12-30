import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';
import type { TagStatus } from '../tag/types.js';

/** ListItem has only M and L; it always sets its own size (L2) */
export type ListItemSize = 'm' | 'l';
/** 'uppercase' (a legend, the default) or 'asTyped' (content such as page titles) (L1) */
export type ListItemLabelCase = 'uppercase' | 'asTyped';
/** Figma's Trailing Switch / Checkbox / Radio: the whole row toggles it (C11) */
export type ListItemControl = 'switch' | 'checkbox' | 'radio';

/** Figma's Trailing = Action: a second target after the row (L5) */
export type ListItemAction = {
  icon: EdsIcon;
  /** Required: the IconButton's accessible name, e.g. "Close tab" */
  label: string;
  onclick: (event: MouseEvent) => void;
  disabled?: boolean;
};

// Other attributes and events go through to the row target
type Rest = Omit<HTMLButtonAttributes, 'disabled' | 'type' | 'value' | 'name'> &
  Omit<HTMLAnchorAttributes, 'href' | 'type'>;

export type ListItemProps = {
  /** Required: the visible label */
  label: string;
  /** Default 'uppercase' (L1) */
  labelCase?: ListItemLabelCase;
  /** One line with an ellipsis instead of wrapping, the full label in a
   *  tooltip (#59): lists of page names, sidebars. Default false */
  truncate?: boolean;
  description?: string;
  /** The leading icon */
  icon?: EdsIcon;
  /** Other leading content (an emoji); replaces `icon` (L7) */
  start?: Snippet;
  /** Default 'm' (L2) */
  size?: ListItemSize;
  /** Default 'neutral'. Danger: for destructive rows */
  tone?: 'neutral' | 'danger';
  /** A navigation row: renders an <a> (L3) */
  href?: string;
  /** An action row: renders a <button> (L3). Without href, onclick or control, the row is Static */
  onclick?: (event: MouseEvent) => void;
  /** The current item in a navigation list: a start bar, a Bold label, aria-current (L8) */
  isSelected?: boolean;
  disabled?: boolean;
  /** A full-width Border/Subtle line under the row */
  hasDivider?: boolean;
  /** Trailing text, e.g. a date, a type or a count */
  value?: string;
  /** Trailing chevron: the row navigates (alone, or after a value) */
  hasChevron?: boolean;
  /** Trailing Tag; Static rows only */
  tag?: { label: string; status?: TagStatus };
  /** Trailing action; interactive rows only. The short form of `actions` for
   *  one IconButton */
  action?: ListItemAction;
  /** Any controls or short content at the end of the row, on every kind of row
   *  (#127): a Tag, a read-only RatingInput, up to three IconButtons. They sit
   *  beside the row's link or button, never inside it, and replace `action`.
   *  Give a control the size of the row's others: S in M rows, M in L rows */
  actions?: Snippet;
  /** Trailing control: the row becomes its label (C11) */
  control?: ListItemControl;
  /** Bindable: switch and checkbox rows */
  checked?: boolean;
  /** Bindable: radio rows, the group's selected value (checked when group === value) */
  group?: string;
  /** Control rows: the input's name (required for radio rows) */
  name?: string;
  /** Control rows: the input's value (required for radio rows) */
  inputValue?: string;
} & Omit<Rest, 'onclick'>;
