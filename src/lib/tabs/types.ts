import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';

/** Figma's Size on Tabs and .Tab */
export type TabsSize = 'm' | 'l';
/** Figma's Width: Hug sizes to the tabs, Fill shares the row's width */
export type TabsWidth = 'hug' | 'fill';

/** One tab */
export type TabItem = {
  /** Required: unique in the row; the value `bind:value` holds */
  id: string;
  /** Required: the visible label, uppercase */
  label: string;
  /** Figma's Start icon */
  icon?: EdsIcon;
  /** Figma's Count: an Informative Tag S after the label */
  count?: number | string;
  disabled?: boolean;
  /** Navigation: every tab with an href makes the row a nav of links, the
   *  current one aria-current="page" (no tablist) */
  href?: string;
  /** The id of the app's own panel for this tab (aria-controls), when the
   *  `panel` snippet isn't used */
  controls?: string;
};

export type TabsProps = {
  /** Required: the row's accessible name (aria-label) */
  label: string;
  items: TabItem[];
  /** Bindable: the selected tab's id. Default: the first enabled tab */
  value?: string;
  /** Default 'm' */
  size?: TabsSize;
  /** Default 'hug' */
  width?: TabsWidth;
  /** Figma's Show divider: one Border/Subtle rail under the row. Default
   *  true; turn it off where a divider is already there (a Panel header) */
  divider?: boolean;
  /** The surface under the row, for the overflow fade and the "More tabs"
   *  button: 'raised' inside cards. Default 'background' */
  surface?: 'background' | 'raised' | 'foreground';
  /** The selected tab's content, in a tabpanel labelled by the tab */
  panel?: Snippet<[string]>;
  onchange?: (id: string) => void;
} & Omit<HTMLAttributes<HTMLDivElement>, 'onchange'>;
