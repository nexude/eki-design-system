import type { HTMLAnchorAttributes, HTMLButtonAttributes } from 'svelte/elements';
import type { EdsIcon, IconSize } from '../icon/types.js';
import type { TooltipPlacement } from '../tooltip/place.js';

/** Figma's Variant (Conventions §2) */
export type ButtonVariant = 'primary' | 'secondary' | 'tertiary';
/** Figma's Color, `tone` in code (Conventions §2) */
export type ButtonTone = 'brand' | 'neutral' | 'success' | 'danger';

type Shared = {
  /** Required: the visible label (Button) or the accessible name (IconButton) */
  label: string;
  variant?: ButtonVariant;
  tone?: ButtonTone;
  /** Sets data-size; leave it out to inherit the size from the context (D4d) */
  size?: IconSize;
  /** Not focusable, the disabled look */
  disabled?: boolean;
  /** Focusable, ignores activation, aria-busy, shows a spinning loader-2 */
  isLoading?: boolean;
  /** Renders an <a> with the same look */
  href?: string;
};

// Other attributes and events go through to the element
type Rest = Omit<HTMLButtonAttributes, 'disabled' | 'type'> &
  Omit<HTMLAnchorAttributes, 'href' | 'type'> & {
    type?: 'button' | 'submit' | 'reset';
  };

export type ButtonProps = Shared &
  Omit<Rest, keyof Shared> & {
    startIcon?: EdsIcon;
    endIcon?: EdsIcon;
  };

export type IconButtonProps = Shared &
  Omit<Rest, keyof Shared> & {
    icon: EdsIcon;
    /** Shows `label` as a tooltip on hover and keyboard focus. Default true */
    tooltip?: boolean;
    /** Default 'top' */
    tooltipPlacement?: TooltipPlacement;
  };
