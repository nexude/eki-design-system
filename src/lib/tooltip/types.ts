import type { Snippet } from 'svelte';
import type { IconSize } from '../icon/types.js';
import type { TooltipKind } from './controller.svelte.js';
import type { TooltipPlacement } from './place.js';

export type { TooltipKind, TooltipPlacement };

/** What a Tooltip's trigger spreads on its control */
export type TooltipTriggerProps = {
  'aria-describedby'?: string;
  onpointerenter: (event: PointerEvent) => void;
  onpointerleave: (event: PointerEvent) => void;
  onfocus: (event: FocusEvent) => void;
  onblur: () => void;
  onpointerdown: () => void;
};

export type TooltipProps = {
  /** Required: plain text, a sentence at most */
  text: string;
  /** The side of the trigger. Default 'top'; flips when it doesn't fit */
  placement?: TooltipPlacement;
  /**
   * Default 'description' (aria-describedby). 'label' when the text repeats
   * the trigger's accessible name, so it isn't read twice.
   */
  kind?: TooltipKind;
  /** Only when the trigger's text is cut off (the full text is already in the page) */
  overflow?: boolean;
  disabled?: boolean;
  /** Renders the control; spread the props on it. It must be focusable, unless `overflow` */
  trigger: Snippet<[TooltipTriggerProps]>;
};

export type ToggletipProps = {
  /** Required: the button's accessible name, e.g. "About statuses" */
  label: string;
  /** Required: plain text */
  text: string;
  /** Default 'top' */
  placement?: TooltipPlacement;
  /** The button's size; leave it out to inherit it */
  size?: IconSize;
};
