import type { Snippet } from 'svelte';
import type { HTMLAnchorAttributes, HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';

/** Figma's Size: rows and legends on Component/Height (40 / 56) */
export type SideNavigationSize = 'm' | 'l';

/** A row's or a legend's action: an IconButton Tertiary Neutral */
export type SideNavigationAction = {
  /** Required: the button's accessible name (and its tooltip) */
  label: string;
  icon: EdsIcon;
  onclick: (event: MouseEvent) => void;
};

export type SideNavigationProps = {
  /** Required: names the navigation landmark */
  label: string;
  /** Default 'm' */
  size?: SideNavigationSize;
  /** Above the sections: a title, a view grid */
  header?: Snippet;
  /** Pinned to the bottom: Search, a new-page action */
  footer?: Snippet;
  /** The sections: SideNavigationSection */
  children?: Snippet;
} & Omit<HTMLAttributes<HTMLElement>, 'children'>;

export type SideNavigationSectionProps = {
  /** Required: the uppercase legend that names the list */
  legend: string;
  icon?: EdsIcon;
  /** The legend toggles the list */
  collapsible?: boolean;
  /** Bindable, default true. A closed list stays mounted */
  open?: boolean;
  /** An IconButton in the legend row (Figma's default: plus, "Add") */
  action?: SideNavigationAction;
  /** The rows: SideNavigationItem */
  children?: Snippet;
} & Omit<HTMLAttributes<HTMLDivElement>, 'children'>;

// Other attributes and events go through to the row's link or button
// (#90): oncontextmenu for a page menu, onauxclick to close a tab, data-*
type SideNavigationItemRest = Omit<
  HTMLButtonAttributes,
  'disabled' | 'type' | 'value' | 'onclick' | 'children'
> &
  Omit<HTMLAnchorAttributes, 'href' | 'type' | 'onclick' | 'children'>;

export type SideNavigationItemProps = {
  /** Required: one line; a long label gets an ellipsis and a tooltip */
  label: string;
  /** A link row */
  href?: string;
  /** A button row (when there's no href) */
  onclick?: (event: MouseEvent) => void;
  /** The current view: the indicator bar, SemiBold, aria-current="page" */
  current?: boolean;
  icon?: EdsIcon;
  /** Start content instead of an icon, e.g. an emoji */
  start?: Snippet;
  /** A count after the label */
  value?: string | number;
  /** A second target after the row, e.g. Close */
  action?: SideNavigationAction;
  disabled?: boolean;
} & SideNavigationItemRest;
