import type { HTMLAnchorAttributes, HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { EdsIcon } from '../icon/types.js';
import type { TooltipPlacement } from '../tooltip/place.js';

/**
 * Figma's Variant on Tag (Conventions §2). IconTag has no Removable or
 * Dropdown. Dropdown is code-only: a menu trigger with the Selectable look
 * (in Figma, a Selectable tag with a chevron-down end icon).
 */
export type TagVariant = 'informative' | 'link' | 'selectable' | 'removable' | 'dropdown';
/** Figma's Status (Informative only): shows a fixed status icon */
export type TagStatus = 'success' | 'warning' | 'danger';
/** Tag has only S and M; it always sets its own size (code Tag plan T2) */
export type TagSize = 's' | 'm';

type Shared = {
  /** Required: the visible label (Tag) or the accessible name (IconTag) */
  label: string;
  /** Default 'informative', as in Figma */
  variant?: TagVariant;
  /** Default 's', as in Figma; never inherited (T2) */
  size?: TagSize;
  /** Informative only: the status colours and their fixed icon */
  status?: TagStatus;
  /**
   * Selectable: bindable. A toggle (aria-pressed), or with href the current page (aria-current).
   * Dropdown: the app sets it while a filter is applied; a click never changes it
   */
  isSelected?: boolean;
  /** Link: required. Selectable: makes it a navigation link (T4) */
  href?: string;
  disabled?: boolean;
};

// Other attributes and events go through to the element
type Rest = Omit<HTMLButtonAttributes, 'disabled' | 'type'> &
  Omit<HTMLAnchorAttributes, 'href' | 'type'>;

export type TagProps = Shared &
  Omit<Rest, keyof Shared> & {
    startIcon?: EdsIcon;
    endIcon?: EdsIcon;
    /** Removable: required. Called by the "Remove <label>" button */
    onremove?: () => void;
  };

export type IconTagProps = Shared &
  Omit<Rest, keyof Shared> & {
    /** Required unless `status` is set (the status icon takes its place) */
    icon?: EdsIcon;
    /** Link and Selectable: shows `label` as a tooltip. Default true */
    tooltip?: boolean;
    /** Default 'top' */
    tooltipPlacement?: TooltipPlacement;
  };

/** One option of a Choice group */
export type ChoiceOption = {
  value: string;
  /** The visible label, or the accessible name when the group is iconOnly */
  label: string;
  /** The start icon, the whole item when the group is iconOnly, or the
   *  glyph above the label when the layout is stacked */
  icon?: EdsIcon;
  /** A text glyph for user data (e.g. a mood's emoji), drawn where the icon
   *  would be: above the label when stacked, before it otherwise. `icon`
   *  wins when both are set (#69) */
  emoji?: string;
  disabled?: boolean;
};

export type ChoiceProps = {
  /** Required: the group's accessible name (aria-label) */
  label: string;
  /** Bindable: the selected option's value */
  value?: string;
  options: ChoiceOption[];
  size?: TagSize;
  /** Every item draws as an IconTag; each option's icon is required */
  iconOnly?: boolean;
  /** 'stacked': the group fills its container, items share the width and
   *  draw their icon or emoji above the label, two control heights tall (#69).
   *  Default 'inline' */
  layout?: 'inline' | 'stacked';
  /** Activating the checked item clears the group: value → undefined,
   *  onchange(null). Arrow keys never clear (#68). Default false */
  deselectable?: boolean;
  disabled?: boolean;
  /** null only when deselectable and the checked item was activated */
  onchange?: (value: string | null) => void;
} & Omit<HTMLAttributes<HTMLSpanElement>, 'onchange' | 'role'>;
